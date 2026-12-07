import 'server-only';
import { gmailDisplayFrom, gmailSenderAddress, isGmailApiEnabled } from '@/lib/gmail/config';
import { getGmailApi } from '@/lib/gmail/client';
import { encodeGmailRawMessage } from '@/lib/gmail/encode-raw-message';

export type GmailSendPayload = {
  to: string;
  subject: string;
  html: string;
};

export async function sendGmailMessage(payload: GmailSendPayload): Promise<void> {
  if (!isGmailApiEnabled()) {
    throw new Error('Gmail API is disabled.');
  }

  const sender = gmailSenderAddress();
  if (!sender) {
    throw new Error('Gmail sender address is not configured.');
  }

  const from = gmailDisplayFrom();
  const messageLines = [
    `From: ${from}`,
    `To: ${payload.to}`,
    `Subject: ${payload.subject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=utf-8',
    'Content-Transfer-Encoding: 7bit',
    '',
    payload.html,
  ];

  const gmail = getGmailApi();

  await gmail.users.messages.send({
    userId: 'me',
    requestBody: {
      raw: encodeGmailRawMessage(messageLines),
    },
  });
}