import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/app/components/PageHeader';
import { prisma } from '@/lib/prisma';
import { markAdminSupportRepliesSeen } from '@/lib/support-ticket-notifications';
import {
  shortOrderId,
  supportTicketCategoryLabel,
  supportTicketStatusLabel,
} from '@/lib/support-tickets';
import { SupportTicketReplyForm } from './support-ticket-reply-form';
import { SupportTicketStatusControl } from './support-ticket-status-control';
import { isGmailApiEnabled } from '@/lib/gmail/config';
import { SyncTicketGmailButton } from './sync-ticket-gmail-button';

function replySourceLabel(
  direction: string,
  emailSent: boolean,
  gmailMessageId: string | null
) {
  if (direction === 'INBOUND') {
    return gmailMessageId ? 'Customer (email)' : 'Customer';
  }
  if (emailSent) return 'Support · emailed to customer';
  return 'Support';
}

function statusClass(status: string) {
  if (status === 'RESOLVED' || status === 'CLOSED') return 'bg-green-100 text-green-800';
  if (status === 'IN_PROGRESS') return 'bg-blue-100 text-blue-800';
  return 'bg-stone-100 text-stone-700';
}

export default async function AdminSupportTicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const ticket = await prisma.supportTicket.findUnique({
    where: { id },
    include: {
      user: { select: { name: true, email: true } },
      order: { select: { id: true } },
      replies: {
        orderBy: { createdAt: 'asc' },
        include: {
          author: { select: { name: true, email: true } },
        },
      },
    },
  });

  if (!ticket) notFound();

  const customerName = ticket.user.name ?? ticket.user.email;

  await markAdminSupportRepliesSeen(ticket.id);

  return (
    <main className="mx-auto max-w-3xl p-6">
      <p className="text-sm">
        <Link href="/admin/support-tickets" className="text-green-800 hover:text-stone-900">
          ← All support tickets
        </Link>
      </p>
      <PageHeader
        title={ticket.subject}
        description={`${supportTicketCategoryLabel(ticket.category)} · Order ${shortOrderId(ticket.order.id)} · ${customerName} (${ticket.user.email})`}
        variant="admin"
        overline="Support ticket"
      />

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <span className={`rounded px-2 py-0.5 text-xs ${statusClass(ticket.status)}`}>
          {supportTicketStatusLabel(ticket.status)}
        </span>
        <SupportTicketStatusControl ticketId={ticket.id} initialStatus={ticket.status} />
      </div>

      <section className="mt-8 rounded-lg border border-gray-200 bg-white p-4">
        <h2 className="text-sm font-medium text-gray-900">Original message</h2>
        <p className="mt-1 text-xs text-gray-500">
          {ticket.createdAt.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
          })}{' '}
          · Customer
        </p>
        <p className="mt-3 whitespace-pre-wrap text-sm text-gray-700">{ticket.message}</p>
      </section>

      {ticket.replies.length > 0 ? (
        <section className="mt-6 space-y-3">
          <h2 className="text-sm font-medium text-gray-900">Replies</h2>
          {ticket.replies.map((reply) => {
            const isUnseen =
              reply.direction === 'INBOUND' && reply.adminSeenAt === null;

            return (
            <article
              key={reply.id}
              className={`rounded-lg border p-4 ${
                isUnseen
                  ? 'border-blue-300 bg-blue-50 ring-1 ring-blue-200'
                  : 'border-gray-200 bg-gray-50'
              }`}
            >
              <p className="text-xs text-gray-500">
                {reply.createdAt.toLocaleString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                })}{' '}
                · {reply.author.name ?? reply.author.email} ·{' '}
                {replySourceLabel(reply.direction, reply.emailSent, reply.gmailMessageId)}
                {isUnseen ? (
                  <span className="ml-2 rounded bg-blue-600 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                    New
                  </span>
                ) : null}
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm text-gray-800">{reply.message}</p>
            </article>
          );
          })}
        </section>
      ) : null}

      {isGmailApiEnabled() ? <SyncTicketGmailButton ticketId={ticket.id} /> : null}

      <SupportTicketReplyForm ticketId={ticket.id} gmailEnabled={isGmailApiEnabled()} />
    </main>
  );
}