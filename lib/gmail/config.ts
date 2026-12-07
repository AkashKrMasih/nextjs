import 'server-only';

/** Gmail send/sync is off unless `GMAIL_API_ENABLED=true` in `.env`. */
export function isGmailApiEnabled(): boolean {
  return process.env.GMAIL_API_ENABLED?.trim().toLowerCase() === 'true';
}

const GMAIL_ENV_KEYS = [
  'GMAIL_CLIENT_ID',
  'GMAIL_CLIENT_SECRET',
  'GMAIL_REFRESH_TOKEN',
] as const;

export function missingGmailApiCredentials(): string[] {
  if (!isGmailApiEnabled()) {
    return ['GMAIL_API_ENABLED'];
  }
  const missing: string[] = [];
  for (const key of GMAIL_ENV_KEYS) {
    if (!process.env[key]?.trim()) missing.push(key);
  }
  if (!gmailSenderAddress()) missing.push('GMAIL_SENDER (or EMAIL_FROM with an address)');
  return missing;
}

/** Address authorized for Gmail API send (refresh token must match this account). */
export function gmailSenderAddress(): string | null {
  const direct = process.env.GMAIL_SENDER?.trim();
  if (direct) return direct;

  const from = process.env.EMAIL_FROM?.trim();
  if (!from) return null;

  const bracketed = from.match(/<([^>]+)>/);
  if (bracketed) return bracketed[1].trim();

  if (from.includes('@')) return from;
  return null;
}

export function gmailDisplayFrom(): string {
  const display = process.env.GMAIL_SENDER_NAME?.trim();
  const address = gmailSenderAddress();
  if (display && address) return `${display} <${address}>`;
  if (process.env.EMAIL_FROM?.trim()) return process.env.EMAIL_FROM.trim();
  return address ?? 'support@example.com';
}