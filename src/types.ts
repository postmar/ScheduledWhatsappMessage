export const RECURRENCE_TYPES = ['once', 'daily', 'weekly', 'monthly'] as const;
export type RecurrenceType = (typeof RECURRENCE_TYPES)[number]; //in list

export type MessageStatus =
  | 'pending'    // waiting for the time
  | 'sending'    // sending to the destine
  | 'sent'       // sent to user
  | 'failed'     // re-tries unable
  | 'cancelled'; // cancelled by the user

export interface ScheduledMessage {
  id: string;                 // example: crypto.randomUUID()
  recipient: string;          // example: JID: "51987654321@s.whatsapp.net"
  message: string;
  scheduledAt: number;        // epoch ms in UTC (always)
  timezone: string;           // example: IANA: "Europe/Madrid"
  recurrence: RecurrenceType;
  recurrenceEndAt?: number;   // example: "optional", epoch ms
  status: MessageStatus;
  attempts: number;
  lastError?: string;
  createdAt: number;
  updatedAt: number;
  sentAt?: number;
}

// what ask the user, and the rest what the system generates
export type NewScheduledMessage = Pick<
  ScheduledMessage,
  'recipient' | 'message' | 'scheduledAt' | 'timezone' | 'recurrence' | 'recurrenceEndAt'
>;