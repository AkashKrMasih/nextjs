import 'server-only';
import { isGmailApiEnabled } from '@/lib/gmail/config';
import { getGmailApi } from '@/lib/gmail/client';
import { parseGmailMessage, type ParsedGmailMessage } from '@/lib/gmail/parse-message';

function assertGmailEnabled() {
  if (!isGmailApiEnabled()) {
    throw new Error('Gmail API is disabled.');
  }
}

export async function listGmailMessageIds(query: string, maxMessages = 200): Promise<string[]> {
  assertGmailEnabled();
  const gmail = getGmailApi();
  const ids: string[] = [];
  let pageToken: string | undefined;

  while (ids.length < maxMessages) {
    const response = await gmail.users.messages.list({
      userId: 'me',
      q: query,
      maxResults: Math.min(100, maxMessages - ids.length),
      pageToken,
    });

    for (const entry of response.data.messages ?? []) {
      if (entry.id) ids.push(entry.id);
    }

    pageToken = response.data.nextPageToken ?? undefined;
    if (!pageToken) break;
  }

  return ids;
}

export async function fetchGmailMessage(messageId: string): Promise<ParsedGmailMessage | null> {
  assertGmailEnabled();
  const gmail = getGmailApi();
  const response = await gmail.users.messages.get({
    userId: 'me',
    id: messageId,
    format: 'full',
  });

  return parseGmailMessage(response.data);
}