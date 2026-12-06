'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  SUPPORT_TICKET_STATUSES,
  supportTicketStatusLabel,
} from '@/lib/support-tickets';

export function SupportTicketStatusControl({
  ticketId,
  initialStatus,
}: {
  ticketId: string;
  initialStatus: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setStatus(initialStatus);
  }, [initialStatus]);

  async function onChange(next: string) {
    if (updating || next === status) return;
    setUpdating(true);
    setError('');

    const response = await fetch(`/api/support-tickets/${ticketId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: next }),
    });
    const payload = await response.json().catch(() => ({}));
    setUpdating(false);

    if (!response.ok) {
      setError(payload.error ?? 'Could not update status');
      return;
    }

    setStatus(next);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-1">
      <select
        value={status}
        disabled={updating}
        onChange={(event) => onChange(event.target.value)}
        className="rounded border border-gray-300 bg-white px-2 py-1 text-xs"
        aria-label="Ticket status"
      >
        {SUPPORT_TICKET_STATUSES.map((value) => (
          <option key={value} value={value}>
            {supportTicketStatusLabel(value)}
          </option>
        ))}
      </select>
      {error ? <span className="text-xs text-red-600">{error}</span> : null}
    </div>
  );
}