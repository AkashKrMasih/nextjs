export { getGmailApi } from '@/lib/gmail/client';
export {
  gmailDisplayFrom,
  gmailSenderAddress,
  isGmailApiEnabled,
  missingGmailApiCredentials,
} from '@/lib/gmail/config';
export {
  buildTicketCustomerEmailQuery,
  emailSubjectMatchesTicket,
  normalizeEmailSubject,
} from '@/lib/gmail/build-ticket-search-query';
export { fetchGmailMessage, listGmailMessageIds } from '@/lib/gmail/fetch-messages';
export { parseGmailMessage, type ParsedGmailMessage } from '@/lib/gmail/parse-message';
export { getGmailOAuthClient } from '@/lib/gmail/oauth-client';
export { sendGmailMessage, type GmailSendPayload } from '@/lib/gmail/send-message';