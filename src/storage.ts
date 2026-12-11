import fs from 'node:fs/promises';
import path from 'node:path';
import { ScheduledMessage } from './types.js';

/** Absolute path to the JSON file where the single-item queue persists */
const QUEUE_FILE = path.join(process.cwd(), 'data', 'queue.json');

fs.writeFile

/**
 * Reads the currently scheduled message from disk.
 * Returns `null` if no message is queued or if the file does not exist yet.
 * 
 * @returns {Promise<ScheduledMessage | null>} The pending message or null.
 */
export async function getQueuedMessage(): Promise<ScheduledMessage | null> 
{
  try {
    const rawData = await fs.readFile(QUEUE_FILE, 'utf-8');
    // JSON.parse returns 'any', so we explicitly cast it to ScheduledMessage
    return JSON.parse(rawData) as ScheduledMessage;
  } catch (error: any) {
    // ENOENT means "Error NO ENTry" (the file has not been created yet)
    if (error.code === 'ENOENT') {
      return null;
    }
    throw error;
  }
}

/**
 * Saves or updates the single allowed message in the queue.
 * 
 * @param {ScheduledMessage} messageData Data of the message to schedule.
 */
export async function saveQueuedMessage(messageData: ScheduledMessage): Promise<void> {
  await fs.mkdir(path.dirname(QUEUE_FILE), { recursive: true });
  // Format JSON with 2-space indentation for readability
  await fs.writeFile(QUEUE_FILE, JSON.stringify(messageData, null, 2), 'utf-8');
}

/**
 * Removes the message from the queue once sent or canceled,
 * freeing the slot to allow scheduling a new one.
 */
export async function clearQueuedMessage(): Promise<void> {
  try {
    await fs.unlink(QUEUE_FILE);
  } catch (error: any) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }
}
