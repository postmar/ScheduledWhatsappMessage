import type { NewScheduledMessage, RecurrenceType, ScheduledMessage } from './types.js';

/** Injected send function (implemented in index.ts using WhatsAppClient). */
export type SendFn = (msg: ScheduledMessage) => Promise<void>;

/** Max setTimeout delay in Node (~24.8 days). */
export const MAX_TIMEOUT_MS = 2_147_483_647;

export interface SchedulerOptions {
  send: SendFn;
  maxAttempts: number;
  /** Optional event callback: 'scheduled' | 'sent' | 'failed' | 'retry' */
  onEvent?: (event: string, msg: ScheduledMessage) => void;
}

/** Creates the scheduler. Does not start anything yet. */
export function createScheduler(opts: SchedulerOptions): Scheduler;

export interface Scheduler {
  /** Re-arms all 'pending' messages from storage. Call after initStorage. */
  recover(): Promise<void>;

  /** Validates, saves as pending and arms the timer. Returns the created message. */
  schedule(input: NewScheduledMessage): Promise<ScheduledMessage>;

  /** Cancels if pending. Returns false if missing or not pending. */
  cancel(id: string): Promise<boolean>;

  /** Moves a pending message's scheduled time. */
  reschedule(id: string, newScheduledAt: number): Promise<ScheduledMessage>;

  /** Forces an immediate send, ignoring the scheduled time. */
  sendNow(id: string): Promise<void>;

  /** Clears all timers (process shutdown). */
  stop(): void;
}

/** Pure next-date calculation based on recurrence and timezone. */
export function calculateNextDate(
  currentTimestamp: number,
  recurrence: RecurrenceType,
  timezone: string
): number;