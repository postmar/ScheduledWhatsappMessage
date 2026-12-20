import fs from 'node:fs/promises';
import path from 'node:path';
import type { AppConfig } from './config.js';
import type { MessageStatus, ScheduledMessage } from './types.js';

/** Absolute path of the data folder (set by initStorage). */
let dataDir = path.resolve(process.cwd(), 'data');

/** Absolute path of the JSON file that persists every message. */
let messagesFile = path.join(dataDir, 'messages.json');

/**
 * Serializes writes: each write waits for the previous one to finish.
 * Without this, two concurrent saveMessage() calls could overwrite each other.
 */
let writeQueue: Promise<void> = Promise.resolve();

/** Create the data folder if it doesn't exist. Call once at startup. */
export async function initStorage(config: AppConfig): Promise<void> {
  // Resolve relative paths against the current working directory.
  dataDir = path.resolve(config.dataDir || './data');
  messagesFile = path.join(dataDir, 'messages.json');

  try {
    await fs.mkdir(dataDir, { recursive: true });
  } catch (error) {
    throw new Error(
      `Could not create data folder "${dataDir}": ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

/**
 * Reads every message from disk.
 * Returns [] if the file doesn't exist; throws a clear error if it is corrupted.
 */
async function readAll(): Promise<ScheduledMessage[]> {
  try {
    const raw = await fs.readFile(messagesFile, 'utf-8');
    const parsed: unknown = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      throw new Error(`Invalid storage format in ${messagesFile}: expected an array`);
    }

    return parsed as ScheduledMessage[];
  } catch (error: any) {
    if (error?.code === 'ENOENT') return [];
    if (error instanceof SyntaxError) {
      throw new Error(`Corrupted storage file ${messagesFile}: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Runs a write task after the previous write finished.
 * Keeps the queue alive even if a task fails, and returns the task's error to the caller.
 */
function enqueueWrite(task: () => Promise<void>): Promise<void> {
  const run = writeQueue.then(task, task);
  writeQueue = run.catch(() => {});
  return run;
}

/** Atomic write: write a temp file first, then rename it over the real one. */
async function writeAll(messages: ScheduledMessage[]): Promise<void> {
  const tempFile = `${messagesFile}.tmp`;
  const json = JSON.stringify(messages, null, 2);

  await fs.writeFile(tempFile, json, 'utf-8');
  await fs.rename(tempFile, messagesFile);
}

/** All messages (history), optionally filtered by status and sorted by scheduledAt. */
export async function listMessages(
  filter?: { status?: MessageStatus }
): Promise<ScheduledMessage[]> {
  const messages = await readAll();
  const filtered = filter?.status
    ? messages.filter((msg) => msg.status === filter.status)
    : messages;

  return filtered.sort((a, b) => a.scheduledAt - b.scheduledAt);
}

/** Returns one message by id, or null if it doesn't exist. */
export async function getMessage(id: string): Promise<ScheduledMessage | null> {
  const messages = await readAll();
  return messages.find((msg) => msg.id === id) ?? null;
}

/** Inserts a new message or updates an existing one (matched by id). */
export async function saveMessage(msg: ScheduledMessage): Promise<void> {
  await enqueueWrite(async () => {
    const messages = await readAll();
    const index = messages.findIndex((item) => item.id === msg.id);

    if (index === -1) {
      messages.push(msg);
    } else {
      messages[index] = msg;
    }

    await writeAll(messages);
  });
}

/** Deletes a message by id. Returns true if it existed. */
export async function deleteMessage(id: string): Promise<boolean> {
  let existed = false;

  await enqueueWrite(async () => {
    const messages = await readAll();
    const remaining = messages.filter((msg) => msg.id !== id);

    existed = remaining.length !== messages.length;
    if (existed) await writeAll(remaining);
  });

  return existed;
}

/**
 * Updates only the given fields and refreshes updatedAt.
 * The id cannot be changed through the patch.
 * Returns the updated message, or null if it doesn't exist.
 */
export async function patchMessage(
  id: string,
  patch: Partial<ScheduledMessage>
): Promise<ScheduledMessage | null> {
  let updated: ScheduledMessage | null = null;

  await enqueueWrite(async () => {
    const messages = await readAll();
    const index = messages.findIndex((msg) => msg.id === id);

    if (index === -1) { return };

    updated = {
      ...messages[index],
      ...patch,
      id,
      updatedAt: Date.now(),
    };
    messages[index] = updated;

    await writeAll(messages);
  });

  return updated;
}

/** Pending messages, sorted by scheduledAt (used to re-arm timers on startup). */
export async function getPendingMessages(): Promise<ScheduledMessage[]> {
  return listMessages({ status: 'pending' });
}
