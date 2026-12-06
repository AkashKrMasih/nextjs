import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { sendSupportTicketReplyEmail } from '@/lib/support-ticket-reply-email';

async function appOrigin() {
  if (process.env.APP_URL?.trim()) return process.env.APP_URL.trim().replace(/\/$/, '');
  const headerList = await headers();
  const host = headerList.get('x-forwarded-host') ?? headerList.get('host') ?? 'localhost:3000';
  const proto = headerList.get('x-forwarded-proto') ?? 'http';
  return `${proto}://${host}`;
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Not allowed' }, { status: 403 });
  }

  const { id: ticketId } = await params;
  const body = await request.json().catch(() => null);
  const message = typeof body?.message === 'string' ? body.message.trim() : '';

  if (!message || message.length > 5000) {
    return NextResponse.json(
      { error: 'Reply message is required (max 5000 characters).' },
      { status: 400 }
    );
  }

  const ticket = await prisma.supportTicket.findUnique({
    where: { id: ticketId },
    include: {
      user: { select: { email: true, name: true } },
    },
  });

  if (!ticket) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const customerName = ticket.user.name?.trim() || ticket.user.email.split('@')[0] || 'there';
  const emailResult = await sendSupportTicketReplyEmail({
    to: ticket.user.email,
    customerName,
    ticketSubject: ticket.subject,
    replyMessage: message,
    supportUrl: `${await appOrigin()}/support`,
  });

  if ('error' in emailResult) {
    return NextResponse.json({ error: emailResult.error }, { status: 503 });
  }

  const reply = await prisma.$transaction(async (tx) => {
    const created = await tx.supportTicketReply.create({
      data: {
        ticketId,
        authorId: session.userId,
        message,
        direction: 'OUTBOUND',
        emailSent: true,
      },
      select: {
        id: true,
        message: true,
        emailSent: true,
        createdAt: true,
        author: { select: { name: true, email: true } },
      },
    });

    if (ticket.status === 'OPEN') {
      await tx.supportTicket.update({
        where: { id: ticketId },
        data: { status: 'IN_PROGRESS' },
      });
    }

    return created;
  });

  return NextResponse.json(
    {
      ...reply,
      createdAt: reply.createdAt.toISOString(),
      authorName: reply.author.name ?? reply.author.email,
    },
    { status: 201 }
  );
}