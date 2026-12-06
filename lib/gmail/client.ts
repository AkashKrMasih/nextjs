import 'server-only';
import { google } from 'googleapis';
import { getGmailOAuthClient } from '@/lib/gmail/oauth-client';

export function getGmailApi() {
  const auth = getGmailOAuthClient();
  return google.gmail({ version: 'v1', auth });
}