import { AppConfig } from './config.js';

import type { WASocket } from '@whiskeysockets/baileys';

export type WhatsAppStatus = 'connecting' | 'qr' | 'open' | 'closed';

export interface WhatsAppClient {
  connect(): Promise<void>;                             // create socket, show QR
  waitUntilReady(timeoutMs?: number): Promise<void>;    // resolves when status === 'open'
  sendText(recipient: string, text: string): Promise<void>;
  getStatus(): WhatsAppStatus;
  disconnect(): Promise<void>;                          // logout/clean close
}

export function createWhatsAppClient(config: AppConfig): WhatsAppClient;

/** Connection point: Verify if number is on Whatsapp. */
export function numberExists(sock: WASocket, phone: string): Promise<boolean>;

/** true if Whatsapp number exists (use sock.onWhatsApp). */
export async function isValidWhatsAppNumber(sock: WASocket, phone: string): Promise<boolean> {
  const results = await sock.onWhatsApp(phone);
  const user = results?.[0];

  if (user?.exists) {
    return true;
  }
  return false;
}