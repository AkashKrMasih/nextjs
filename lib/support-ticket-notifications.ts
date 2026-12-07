import 'server-only';
import { prisma } from '@/lib/prisma';

export async function countUnseenSupportReplies(userId: string): Promise<number> {
  return prisma.supportTicketReply.count({
    where: {
      direction: 'OUTBOUND',
      customerSeenAt: null,
      ticket: { userId },
    },
  });
}

export async function markSupportRepliesSeen(userId: string): Promise<void> {
  await prisma.supportTicketReply.updateMany({
    where: {
      direction: 'OUTBOUND',
      customerSeenAt: null,
      ticket: { userId },
    },
    data: { customerSeenAt: new Date() },
  });
}

export async function countUnseenAdminSupportReplies(): Promise<number> {
  return prisma.supportTicketReply.count({
    where: {
      direction: 'INBOUND',
      adminSeenAt: null,
    },
  });
}

export async function markAdminSupportRepliesSeen(ticketId: string): Promise<void> {
  await prisma.supportTicketReply.updateMany({
    where: {
      ticketId,
      direction: 'INBOUND',
      adminSeenAt: null,
    },
    data: { adminSeenAt: new Date() },
  });
}