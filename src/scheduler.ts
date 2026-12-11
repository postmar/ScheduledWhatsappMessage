import { WASocket } from '@whiskeysockets/baileys';
import { ScheduledMessage, RecurrenceType } from './types.js';
import { getQueuedMessage, saveQueuedMessage, clearQueuedMessage } from './storage.js';

/** 
 * Maximum safe timeout limit in Node.js (~24.8 days in milliseconds).
 * If the target date is further away, the timer chunks the wait until reaching the exact timestamp.
 */
const MAX_TIMEOUT_MS = 2_147_483_647;

/** In-memory reference to the active timer so it can be cleared if needed */
let activeTimer: NodeJS.Timeout | null = null;

/**
 * Calculates the next execution timestamp based on the recurrence type.
 * 
 * @param {number} currentTimestamp Current scheduled timestamp in milliseconds.
 * @param {RecurrenceType} recurrence Recurrence interval ('once' | 'daily' | 'weekly' | 'monthly').
 * @returns {number} Next execution timestamp in milliseconds.
 */
function calculateNextDate(currentTimestamp: number, recurrence: RecurrenceType): number {
  const nextDate = new Date(currentTimestamp);
  if (recurrence === 'daily') nextDate.setDate(nextDate.getDate() + 1);
  if (recurrence === 'weekly') nextDate.setDate(nextDate.getDate() + 7);
  if (recurrence === 'monthly') nextDate.setMonth(nextDate.getMonth() + 1);
  return nextDate.getTime();
}

/**
 * Starts the internal timer to trigger the message delivery at the exact timestamp.
 * 
 * @param {WASocket} sock Active WhatsApp socket connection instance.
 * @param {ScheduledMessage} task Scheduled message payload.
 */
export function startTimer(sock: WASocket, task: ScheduledMessage): void 
{
  if (activeTimer) clearTimeout(activeTimer);

  const delay = task.scheduledAt - Date.now();

  // If the target date is more than ~24.8 days away, schedule an intermediate check
  if (delay > MAX_TIMEOUT_MS) {
    activeTimer = setTimeout(() => startTimer(sock, task), MAX_TIMEOUT_MS);
    return;
  }

  // If the timestamp already passed (e.g., server was offline), send immediately (delay = 0)
  const safeDelay = Math.max(0, delay);

  activeTimer = setTimeout(async () => {
    try {
      await sock.sendMessage(task.recipient, { text: task.message });
      console.log(`Scheduled message sent to ${task.recipient}`);

      if (task.recurrence === 'once') {
        await clearQueuedMessage();
        activeTimer = null;
      } else {
        // If recurring, calculate the next date and update the persisted queue
        const nextTask: ScheduledMessage = {
          ...task,
          scheduledAt: calculateNextDate(task.scheduledAt, task.recurrence),
        };
        await saveQueuedMessage(nextTask);
        startTimer(sock, nextTask);
      }
    } catch (error) {
      console.error('Failed to send scheduled message:', error);
    }
  }, safeDelay);
}

/**
 * Schedules a new message while enforcing the "only 1 message at a time" rule.
 * 
 * @param {WASocket} sock Active WhatsApp socket connection instance.
 * @param {ScheduledMessage} newTask New message task to schedule.
 * @throws {Error} If a scheduled message is already waiting in the queue.
 */
export async function scheduleNewMessage(sock: WASocket, newTask: ScheduledMessage): Promise<void> {
  const existing = await getQueuedMessage();
  if (existing) {
    throw new Error('A message is already queued. Cancel it first before scheduling a new one.');
  }

  await saveQueuedMessage(newTask);
  startTimer(sock, newTask);
}

/**
 * Cancels the currently queued message and frees the slot.
 * 
 * @returns {Promise<boolean>} True if a message was canceled, false if the queue was already empty.
 */
export async function cancelCurrentMessage(): Promise<boolean> {
  const existing = await getQueuedMessage();
  if (!existing) return false;

  if (activeTimer) {
    clearTimeout(activeTimer);
    activeTimer = null;
  }
  await clearQueuedMessage();
  return true;
}
