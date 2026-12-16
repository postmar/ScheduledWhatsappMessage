import fs from "node:fs/promises";
import { AppConfig, loadConfig } from "./config.js";

/** Create dataDir if doesn't exists. call at the start. */
export async function initStorage(config: AppConfig): Promise<void> {
    try {
        const targetDir = config.dataDir || './data';
    // Creates the folder (from .env or './data') and does nothing if it already exists
        await fs.mkdir(targetDir, {recursive: true})
    } catch (Error) {
        console.error("No fue posible crear una carpeta y inicializar el almacenamiento: ", Error);
        throw Error; // avoids the app from stoping
    }
}

/** All the message (for history). */
export function listMessages(filter?: { status?: MessageStatus }): Promise<ScheduledMessage[]> {
    
}

/** A message for id, or null. */
export function getMessage(id: string): Promise<ScheduledMessage | null>;

/** Insert or update for id. Atomic writing (tmp + rename). */
export function saveMessage(msg: ScheduledMessage): Promise<void>;

/** Erase for ID. Returns true if exists. */
export function deleteMessage(id: string): Promise<boolean>;

/** shortcut to change status/parcials and update updatedAt. */
export function patchMessage(id: string, patch: Partial<ScheduledMessage>): Promise<ScheduledMessage | null>;

/** Pending managed for scheduledAt (The ones are necessary to reassemble). */
export function getPendingMessages(): Promise<ScheduledMessage[]>;