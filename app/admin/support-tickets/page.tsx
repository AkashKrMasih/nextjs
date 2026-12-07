import { prisma } from '@/lib/prisma';
import { PageHeader } from '@/app/components/PageHeader';
import { SupportTicketList } from './support-ticket-list';
import { isGmailApiEnabled } from '@/lib/gmail/config';
import { SyncAllTicketsGmailButton } from './sync-gmail-button';

export default async function AdminSupportTicketsPage() {
  const tickets = await prisma.supportTicket.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { name: true, email: true } },
      order: { select: { id: true } },
      _count: { select: { replies: true } },
    },
  });

  const unseenGroups = await prisma.supportTicketReply.groupBy({
    by: ['ticketId'],
    where: { direction: 'INBOUND', adminSeenAt: null },
    _count: { _all: true },
  });
  const unseenByTicket = new Map(
    unseenGroups.map((row) => [row.ticketId, row._count._all])
  );

  return (
    <main className="mx-auto max-w-6xl p-6">
      <PageHeader
        title="Support tickets"
        description={`${tickets.length} ${tickets.length === 1 ? 'ticket' : 'tickets'}, newest first`}
        variant="admin"
        overline="Customer support"
        actions={isGmailApiEnabled() ? <SyncAllTicketsGmailButton /> : undefined}
      />
      <SupportTicketList
        tickets={tickets.map((ticket) => ({
          id: ticket.id,
          subject: ticket.subject,
          message: ticket.message,
          category: ticket.category,
          status: ticket.status,
          orderId: ticket.order.id,
          customerName: ticket.user.name ?? ticket.user.email,
          customerEmail: ticket.user.email,
          replyCount: ticket._count.replies,
          unseenCustomerReplies: unseenByTicket.get(ticket.id) ?? 0,
          createdAt: ticket.createdAt.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
          }),
        }))}
      />
    </main>
  );
}
