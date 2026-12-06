import 'server-only';
import { google } from 'googleapis';

let cachedClient: InstanceType<typeof google.auth.OAuth2> | null = null;

export function getGmailOAuthClient() {
  if (cachedClient) return cachedClient;

  const clientId = process.env.GMAIL_CLIENT_ID?.trim();
  const clientSecret = process.env.GMAIL_CLIENT_SECRET?.trim();
  const refreshToken = process.env.GMAIL_REFRESH_TOKEN?.trim();

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error('Gmail API credentials are not configured.');
  }

  const oauth2 = new google.auth.OAuth2(clientId, clientSecret);
  oauth2.setCredentials({ refresh_token: refreshToken });
  cachedClient = oauth2;
  return oauth2;
}