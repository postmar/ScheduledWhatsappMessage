import { DateTime } from "luxon";

import type { NewScheduledMessage } from './types.js';

/** "51987654321" -> "51987654321@s.whatsapp.net". Only digits + JID. throws if invalid. */
export function normalizeJid(input: string): string;

/** true if Whatsapp number exists (use sock.onWhatsApp). */
export function isValidWhatsAppNumber(sock: WASocket, phone: string): Promise<boolean>;

/** Convert "2026-12-20" + "09:30" + "America/City" to epoch ms UTC. "it uses Luxon-DateTime"*/
export function parseDateTime(date: string, time: string, timezone: string): number;

/** Valid all the input. throws Err with a clear message if wrong. */
export function validateNewMessage(input: NewScheduledMessage): void;
// Rules: recipient not void, message not void, scheduledAt > Date.now(),
// recurrence valid, timezone IANA valid.