import 'server-only';
import { render } from '@react-email/render';
import { SupportTicketReplyEmail } from '@/emails/support-ticket-reply';
import { missingGmailApiCredentials } from '@/lib/gmail/config';
import { sendGmailMessage } from '@/lib/gmail/send-message';

export type SupportTicketReplyEmailInput = {
  to: string;
  customerName: string;
  ticketSubject: string;
  replyMessage: string;
  supportUrl: string;
};

export async function sendSupportTicketReplyEmail(input: SupportTicketReplyEmailInput) {
  const missing = missingGmailApiCredentials();
  if (missing.length > 0) {
    return {
      error: `Gmail API is not configured. Set ${missing.join(', ')} in .env.`,
    };
  }

  const subject = `Re: ${input.ticketSubject}`;
  const html = await render(
    SupportTicketReplyEmail({
      customerName: input.customerName,
      ticketSubject: input.ticketSubject,
      replyMessage: input.replyMessage,
      supportUrl: input.supportUrl,
    })
  );

  try {
    await sendGmailMessage({ to: input.to, subject, html });
  } catch (error) {
    console.error('Support ticket reply email failed:', error);
    return { error: 'Could not send the reply email. Check Gmail API configuration.' };
  }

  return { ok: true as const };
}