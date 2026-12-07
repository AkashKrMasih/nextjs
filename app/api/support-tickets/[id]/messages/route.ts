import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';

/** Customer follow-up message on their own ticket. */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Sign in to reply.' }, { status: 401 });
  }

  const { id: ticketId } = await params;
  const body = await request.json().catch(() => null);
  const message = typeof body?.message === 'string' ? body.message.trim() : '';

  if (!message || message.length > 5000) {
    return NextResponse.json(
      { error: 'Message is required (max 5000 characters).' },
      { status: 400 }
    );
  }

  const ticket = await prisma.supportTicket.findFirst({
    where: { id: ticketId, userId: session.userId },
    select: { id: true, status: true },
  });

  if (!ticket) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const reply = await prisma.$transaction(async (tx) => {
    const created = await tx.supportTicketReply.create({
      data: {
        ticketId,
        authorId: session.userId,
        message,
        direction: 'INBOUND',
        emailSent: false,
        adminSeenAt: null,
      },
      select: {
        id: true,
        message: true,
        createdAt: true,
        direction: true,
      },
    });

    if (ticket.status === 'RESOLVED' || ticket.status === 'CLOSED') {
      await tx.supportTicket.update({
        where: { id: ticketId },
        data: { status: 'IN_PROGRESS' },
      });
    } else if (ticket.status === 'OPEN') {
      await tx.supportTicket.update({
        where: { id: ticketId },
        data: { status: 'IN_PROGRESS' },
      });
    }

    return created;
  });

  return NextResponse.json(
    { ...reply, createdAt: reply.createdAt.toISOString() },
    { status: 201 }
  );
}