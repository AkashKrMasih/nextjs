'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function SyncTicketGmailButton({ ticketId }: { ticketId: string }) {
  const router = useRouter();
  const [syncing, setSyncing] = useState(false);
  const [message, setMessage] = useState('');

  async function onClick() {
    if (syncing) return;
    setSyncing(true);
    setMessage('');

    const response = await fetch(`/api/support-tickets/${ticketId}/sync-gmail`, {
      method: 'POST',
    });
    const payload = await response.json().catch(() => ({}));
    setSyncing(false);

    if (!response.ok) {
      setMessage(payload.error ?? 'Sync failed');
      return;
    }

    setMessage(
      `Imported ${payload.imported} email${payload.imported === 1 ? '' : 's'} (${payload.skipped} skipped).`
    );
    router.refresh();
  }

  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={onClick}
        disabled={syncing}
        className="rounded border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-800 hover:bg-gray-50 disabled:opacity-50"
      >
        {syncing ? 'Importing from Gmail…' : 'Import customer emails from Gmail'}
      </button>
      {message ? <span className="text-xs text-gray-600">{message}</span> : null}
    </div>
  );
}