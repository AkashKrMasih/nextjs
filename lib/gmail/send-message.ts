import 'server-only';
import { google } from 'googleapis';
import { gmailDisplayFrom, gmailSenderAddress } from '@/lib/gmail/config';
import { encodeGmailRawMessage } from '@/lib/gmail/encode-raw-message';
import { getGmailOAuthClient } from '@/lib/gmail/oauth-client';

export type GmailSendPayload = {
  to: string;
  subject: string;
  html: string;
};

export async function sendGmailMessage(payload: GmailSendPayload): Promise<void> {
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

  const auth = getGmailOAuthClient();
  const gmail = google.gmail({ version: 'v1', auth });

  await gmail.users.messages.send({
    userId: 'me',
    requestBody: {
      raw: encodeGmailRawMessage(messageLines),
    },
  });
}