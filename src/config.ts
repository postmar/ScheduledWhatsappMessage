import dotenv from 'dotenv';

dotenv.config(); // reads .env from process.cwd()

export interface AppConfig {
  authDir: string;
  dataDir: string;
  timezone: string;
  logLevel: string;
  maxAttempts: number;
}

/** Reads .env and returns validated config. Throws on invalid values. */
export function loadConfig(): AppConfig {
  const authDir = process.env.AUTH_DIR?.trim() || './auth_info';
  const dataDir = process.env.DATA_DIR?.trim() || './data';
  const timezone = process.env.DEFAULT_TIMEZONE?.trim() || 'Europe/Madrid';
  const logLevel = process.env.LOG_LEVEL?.trim() || 'info';

  const maxAttempts = Number(process.env.MAX_ATTEMPTS ?? 3);
  if (!Number.isInteger(maxAttempts) || maxAttempts < 1) {
    throw new Error('MAX_ATTEMPTS must be a positive integer');
  }

  return { authDir, dataDir, timezone, logLevel, maxAttempts };
}