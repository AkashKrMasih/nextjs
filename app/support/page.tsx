import Link from 'next/link';
import { redirect } from 'next/navigation';
import { PageHeader } from '@/app/components/PageHeader';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { markSupportRepliesSeen } from '@/lib/support-ticket-notifications';
import {
  shortOrderId,
  supportTicketCategoryLabel,
  supportTicketStatusLabel,
} from '@/lib/support-tickets';
import { SupportTicketCustomerReplyForm } from './support-ticket-customer-reply-form';

function statusClass(status: string) {
  if (status === 'RESOLVED' || status === 'CLOSED') return 'bg-green-100 text-green-800';
  if (status === 'IN_PROGRESS') return 'bg-blue-100 text-blue-800';
  return 'bg-stone-100 text-stone-700';
}

export default async function SupportPage() {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  const tickets = await prisma.supportTicket.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: 'desc' },
    include: {
      order: {
        select: { id: true, createdAt: true, status: true },
      },
      replies: {
        orderBy: { createdAt: 'asc' },
        select: {
          id: true,
          message: true,
          createdAt: true,
          direction: true,
          customerSeenAt: true,
          gmailMessageId: true,
        },
      },
    },
  });

  await markSupportRepliesSeen(session.userId);

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <PageHeader
        title="Customer support"
        description="Open a ticket about an order. Your requests, newest first."
        variant="store"
        actions={
          <Link
            href="/support/new"
            className="inline-flex items-center rounded-md border border-green-800 bg-white px-4 py-2 text-sm font-medium text-green-800 shadow-sm transition-colors hover:bg-green-50"
          >
            New ticket
          </Link>
        }
      />

      {tickets.length === 0 ? (
        <p className="mt-8 text-sm text-stone-500">
          You have not opened any support tickets yet.{' '}
          <Link href="/support/new" className="text-green-800 hover:text-stone-900">
            Create one
          </Link>{' '}
          if you need help with an order.
        </p>
      ) : (
        <ul className="mt-8 space-y-4">
          {tickets.map((ticket) => {
            const hasUnseenReply = ticket.replies.some(
              (reply) => reply.direction === 'OUTBOUND' && reply.customerSeenAt === null
            );

            return (
            <li
              key={ticket.id}
              className={`rounded-lg border bg-white p-4 ${hasUnseenReply ? 'border-green-700 ring-1 ring-green-700/20' : 'border-stone-300'}`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-medium text-stone-900">{ticket.subject}</h2>
                <time className="text-xs text-stone-500">
                  {ticket.createdAt.toLocaleString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </time>
              </div>
              {hasUnseenReply ? (
                <p className="mt-1 text-xs font-medium text-green-800">New reply from support</p>
              ) : null}
              <p className="mt-1 text-xs text-stone-500">
                Order #{shortOrderId(ticket.order.id)} ·{' '}
                {supportTicketCategoryLabel(ticket.category)}
              </p>
              <span
                className={`mt-2 inline-block rounded px-2 py-0.5 text-xs ${statusClass(ticket.status)}`}
              >
                {supportTicketStatusLabel(ticket.status)}
              </span>
              <p className="mt-3 whitespace-pre-wrap text-sm text-stone-700">{ticket.message}</p>
              {ticket.replies.length > 0 ? (
                <ul className="mt-4 space-y-3 border-t border-stone-200 pt-4">
                  {ticket.replies.map((reply) => {
                    const isUnseen =
                      reply.direction === 'OUTBOUND' && reply.customerSeenAt === null;

                    return (
                    <li
                      key={reply.id}
                      className={`rounded-md p-3 ${isUnseen ? 'bg-green-50 ring-1 ring-green-200' : 'bg-stone-50'}`}
                    >
                      <p className="text-xs font-medium text-stone-600">
                        {reply.direction === 'INBOUND'
                          ? reply.gmailMessageId
                            ? 'You (email)'
                            : 'You'
                          : 'Support team'}
                        {isUnseen ? (
                          <span className="ml-2 rounded bg-green-800 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                            New
                          </span>
                        ) : null}
                      </p>
                      <time className="text-xs text-stone-500">
                        {reply.createdAt.toLocaleString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit',
                        })}
                      </time>
                      <p className="mt-2 whitespace-pre-wrap text-sm text-stone-800">
                        {reply.message}
                      </p>
                    </li>
                  );
                  })}
                </ul>
              ) : null}
              <SupportTicketCustomerReplyForm ticketId={ticket.id} />
            </li>
          );
          })}
        </ul>
      )}
    </main>
  );
}
