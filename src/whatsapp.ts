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