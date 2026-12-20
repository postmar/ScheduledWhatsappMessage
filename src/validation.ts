import { WASocket } from "@whiskeysockets/baileys";
import { DateTime } from "luxon";

import type { NewScheduledMessage } from "./types.js";

/** "51987654321" -> "51987654321@s.whatsapp.net". Only digits + JID. throws if invalid. */
export function normalizeJid(input: string): string {
  try {
    const cleanedInput = input.replace(/[\s\-+]/g, "");
    //appends the Whatsapp domain if it's not already there
    return cleanedInput.includes("@") ? cleanedInput : `${cleanedInput}@s.whatsapp.net`;
  } catch (error) {
    return "";
  }
}

/** true if Whatsapp number exists (use sock.onWhatsApp). */
export async function isValidWhatsAppNumber(sock: WASocket, phone: string): Promise<boolean> {
  const results = await sock.onWhatsApp(phone);
  const user = results?.[0];

  if (user?.exists) {
    return true;
  }
  return false;
}

/** Convert "2026-12-20" + "09:30" + "America/City" to epoch ms UTC. "it uses Luxon-DateTime"*/
export function parseDateTime(date: string, time: string, timezone: string): number {
  //uses Luxon DateTime fromISO method
  const dt = DateTime.fromISO(`${date}T${time}`, { zone: timezone });

  //if in any case fromISO doesn't work
  if (!dt.isValid) {
    throw new Error(`date, time or timezone invalid: ${dt.invalidReason} - ${dt.invalidExplanation}`);
  }
  //convert finally to number
  return dt.toMillis();
}

/** Valid all the input. throws Err with a clear message if wrong. */

export function validateNewMessage(input: NewScheduledMessage): void {
  try {
    if (input.recipient) {
      //use an alternative
      
      
      throw new Error(`recipient is null`);
    }
    if (input.scheduledAt > Date.now()) {
      throw new Error(`scheduledAt is way more longer than the current date`);
    }
  } catch (Error) {
    return;
  }
}
