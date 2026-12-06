'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function SyncAllTicketsGmailButton() {
  const router = useRouter();
  const [syncing, setSyncing] = useState(false);
  const [message, setMessage] = useState('');

  async function onClick() {
    if (syncing) return;
    setSyncing(true);
    setMessage('');

    const response = await fetch('/api/support-tickets/sync-gmail', { method: 'POST' });
    const payload = await response.json().catch(() => ({}));
    setSyncing(false);

    if (!response.ok) {
      setMessage(payload.error ?? 'Sync failed');
      return;
    }

    setMessage(
      `Imported ${payload.imported} email${payload.imported === 1 ? '' : 's'} across ${payload.tickets} ticket${payload.tickets === 1 ? '' : 's'} (${payload.skipped} skipped).`
    );
    router.refresh();
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={onClick}
        disabled={syncing}
        className="rounded border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-800 hover:bg-gray-50 disabled:opacity-50"
      >
        {syncing ? 'Syncing Gmail…' : 'Sync all from Gmail'}
      </button>
      {message ? <p className="max-w-xs text-right text-xs text-gray-600">{message}</p> : null}
    </div>
  );
}