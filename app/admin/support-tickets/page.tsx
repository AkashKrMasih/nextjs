import { prisma } from '@/lib/prisma';
import { PageHeader } from '@/app/components/PageHeader';
import { SupportTicketList } from './support-ticket-list';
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

  return (
    <main className="mx-auto max-w-6xl p-6">
      <PageHeader
        title="Support tickets"
        description={`${tickets.length} ${tickets.length === 1 ? 'ticket' : 'tickets'}, newest first`}
        variant="admin"
        overline="Customer support"
        actions={<SyncAllTicketsGmailButton />}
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
