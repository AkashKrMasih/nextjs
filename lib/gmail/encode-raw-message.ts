/**
 * Gmail API expects a base64url-encoded RFC 2822 message.
 */
export function encodeGmailRawMessage(lines: string[]): string {
  const raw = lines.join('\r\n');
  return Buffer.from(raw, 'utf8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}