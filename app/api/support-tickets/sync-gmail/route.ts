import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { syncAllSupportTicketsFromGmail } from '@/lib/support-ticket-gmail-sync';

export async function POST() {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Not allowed' }, { status: 403 });
  }

  const result = await syncAllSupportTicketsFromGmail();

  if ('error' in result) {
    return NextResponse.json({ error: result.error }, { status: 503 });
  }

  return NextResponse.json(result);
}