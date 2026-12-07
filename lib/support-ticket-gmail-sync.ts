import 'server-only';
import { prisma } from '@/lib/prisma';
import {
  buildTicketCustomerEmailQuery,
  emailSubjectMatchesTicket,
} from '@/lib/gmail/build-ticket-search-query';
import { fetchGmailMessage, listGmailMessageIds } from '@/lib/gmail/fetch-messages';
import { isGmailApiEnabled, missingGmailApiCredentials } from '@/lib/gmail/config';

export type GmailSyncResult = {
  ticketId: string;
  imported: number;
  skipped: number;
};

export type GmailSyncSummary = {
  tickets: number;
  imported: number;
  skipped: number;
  results: GmailSyncResult[];
};

export async function syncSupportTicketEmailsFromGmail(
  ticketId: string
): Promise<GmailSyncResult | { error: string }> {
  if (!isGmailApiEnabled()) {
    return { error: 'Gmail API is disabled.' };
  }

  const missing = missingGmailApiCredentials();
  if (missing.length > 0) {
    return { error: `Gmail API is not configured. Set ${missing.join(', ')} in .env.` };
  }

  const ticket = await prisma.supportTicket.findUnique({
    where: { id: ticketId },
    select: {
      id: true,
      subject: true,
      userId: true,
      createdAt: true,
      status: true,
      user: { select: { email: true } },
    },
  });

  if (!ticket) {
    return { error: 'Ticket not found.' };
  }

  const customerEmail = ticket.user.email.trim().toLowerCase();
  const query = buildTicketCustomerEmailQuery(customerEmail, ticket.createdAt);
  const messageIds = await listGmailMessageIds(query);

  let imported = 0;
  let skipped = 0;

  for (const gmailMessageId of messageIds) {
    const existing = await prisma.supportTicketReply.findUnique({
      where: { gmailMessageId },
      select: { id: true },
    });
    if (existing) {
      skipped += 1;
      continue;
    }

    const parsed = await fetchGmailMessage(gmailMessageId);
    if (!parsed) {
      skipped += 1;
      continue;
    }

    if (parsed.from !== customerEmail) {
      skipped += 1;
      continue;
    }

    if (!emailSubjectMatchesTicket(parsed.subject, ticket.subject)) {
      skipped += 1;
      continue;
    }

    const body = parsed.body.trim().slice(0, 5000);
    if (!body) {
      skipped += 1;
      continue;
    }

    await prisma.supportTicketReply.create({
      data: {
        ticketId: ticket.id,
        authorId: ticket.userId,
        message: body,
        direction: 'INBOUND',
        emailSent: false,
        adminSeenAt: null,
        gmailMessageId: parsed.id,
        emailSubject: parsed.subject.slice(0, 500),
        receivedAt: parsed.receivedAt,
        createdAt: parsed.receivedAt,
      },
    });

    imported += 1;
  }

  if (imported > 0 && (ticket.status === 'RESOLVED' || ticket.status === 'CLOSED')) {
    await prisma.supportTicket.update({
      where: { id: ticket.id },
      data: { status: 'IN_PROGRESS' },
    });
  }

  return { ticketId: ticket.id, imported, skipped };
}

export async function syncAllSupportTicketsFromGmail(): Promise<
  GmailSyncSummary | { error: string }
> {
  if (!isGmailApiEnabled()) {
    return { error: 'Gmail API is disabled.' };
  }

  const missing = missingGmailApiCredentials();
  if (missing.length > 0) {
    return { error: `Gmail API is not configured. Set ${missing.join(', ')} in .env.` };
  }

  const tickets = await prisma.supportTicket.findMany({
    select: { id: true },
    orderBy: { createdAt: 'desc' },
  });

  const results: GmailSyncResult[] = [];
  let imported = 0;
  let skipped = 0;

  for (const ticket of tickets) {
    const result = await syncSupportTicketEmailsFromGmail(ticket.id);
    if ('error' in result) {
      return result;
    }
    results.push(result);
    imported += result.imported;
    skipped += result.skipped;
  }

  return {
    tickets: tickets.length,
    imported,
    skipped,
    results,
  };
}