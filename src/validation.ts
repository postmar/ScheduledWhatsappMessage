import { DateTime } from "luxon";

import { RECURRENCE_TYPES, RecurrenceType } from "./types.js";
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
  // 1. recipient not empty
    if (!input.recipient || input.recipient.trim() === "") {
      throw new Error("El destinatario (recipient) no puede estar vacío.");
    }
  
    // 2. message.trim() not empty
    if (!input.message || input.message.trim() === "") {
      throw new Error("El mensaje no puede estar vacío.");
    }
  
    // 3. scheduledAt finite and scheduletAt > Date.now()
    if (!Number.isFinite(input.scheduledAt) || input.scheduledAt <= Date.now()) {
      throw new Error("La fecha programada (scheduledAt) debe ser un número válido en el futuro.");
    }
  
    // 4. recurrence ∈ once|daily|weekly|monthly
    if (!RECURRENCE_TYPES.includes(input.recurrence)) {
      throw new Error("La recurrencia debe ser 'once', 'daily', 'weekly' o 'monthly'.");
    }
  
    // 5. timezone válida con Luxon
    if (!input.timezone || !DateTime.now().setZone(input.timezone).isValid) {
      throw new Error(`La zona horaria '${input.timezone}' no es válida.`);
    }
  
    // 6. Si hay recurrenceEndAt, debe ser > scheduledAt
    if (input.recurrenceEndAt !== undefined && input.recurrenceEndAt !== null) {
      if (!Number.isFinite(input.recurrenceEndAt) || input.recurrenceEndAt <= input.scheduledAt) {
        throw new Error("La fecha de fin de recurrencia (recurrenceEndAt) debe ser mayor a scheduledAt.");
      }
  }
}
