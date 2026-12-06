import 'server-only';
import type { gmail_v1 } from 'googleapis';

export type ParsedGmailMessage = {
  id: string;
  from: string;
  subject: string;
  body: string;
  receivedAt: Date;
};

function decodeBase64Url(data: string): string {
  const normalized = data.replace(/-/g, '+').replace(/_/g, '/');
  return Buffer.from(normalized, 'base64').toString('utf8');
}

function headerValue(
  headers: gmail_v1.Schema$MessagePartHeader[] | undefined,
  name: string
): string {
  const found = headers?.find((header) => header.name?.toLowerCase() === name.toLowerCase());
  return found?.value?.trim() ?? '';
}

function extractEmailAddress(fromHeader: string): string {
  const bracketed = fromHeader.match(/<([^>]+)>/);
  if (bracketed) return bracketed[1].trim().toLowerCase();
  return fromHeader.trim().toLowerCase();
}

function collectBodies(part: gmail_v1.Schema$MessagePart | undefined): {
  plain: string[];
  html: string[];
} {
  const plain: string[] = [];
  const html: string[] = [];
  if (!part) return { plain, html };

  if (part.body?.data) {
    const decoded = decodeBase64Url(part.body.data);
    if (part.mimeType === 'text/plain') plain.push(decoded);
    if (part.mimeType === 'text/html') html.push(decoded);
  }

  for (const child of part.parts ?? []) {
    const nested = collectBodies(child);
    plain.push(...nested.plain);
    html.push(...nested.html);
  }

  return { plain, html };
}

function htmlToPlainText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();
}

export function parseGmailMessage(message: gmail_v1.Schema$Message): ParsedGmailMessage | null {
  const id = message.id;
  if (!id || !message.payload) return null;

  const from = extractEmailAddress(headerValue(message.payload.headers, 'From'));
  const subject = headerValue(message.payload.headers, 'Subject');
  const internalMs = message.internalDate ? Number(message.internalDate) : NaN;
  const receivedAt = Number.isFinite(internalMs) ? new Date(internalMs) : new Date();

  const { plain, html } = collectBodies(message.payload);
  let body = plain.join('\n').trim();
  if (!body && html.length > 0) {
    body = htmlToPlainText(html.join('\n'));
  }

  if (!body) return null;

  return { id, from, subject, body, receivedAt };
}