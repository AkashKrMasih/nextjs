import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { syncSupportTicketEmailsFromGmail } from '@/lib/support-ticket-gmail-sync';

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Not allowed' }, { status: 403 });
  }

  const { id } = await params;
  const result = await syncSupportTicketEmailsFromGmail(id);

  if ('error' in result) {
    const status = result.error === 'Ticket not found.' ? 404 : 503;
    return NextResponse.json({ error: result.error }, { status });
  }

  return NextResponse.json(result);
}