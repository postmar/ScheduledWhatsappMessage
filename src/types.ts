/**
 * Define the type of repetition able to scheduled
 */
export type RecurrenceType = 'once' | 'daily' | 'weekly' | 'monthly';

/**
 * Represent the only message in queue
 */
export interface ScheduledMessage {
  /** Number destined in JID format Whatsapp (ej: "519876409321@s.whatsapp.net") */
  recipient: string;
  /** Message content of the message */
  message: string;
  /** Time for send the message in Unix estimated */
  scheduledAt: number;
  /** Sending frenquency */
  recurrence: RecurrenceType;
}
