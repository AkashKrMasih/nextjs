'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function SupportTicketReplyForm({ ticketId }: { ticketId: string }) {
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = message.trim();
    if (!trimmed || submitting) return;

    setSubmitting(true);
    setError('');

    const response = await fetch(`/api/support-tickets/${ticketId}/replies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: trimmed }),
    });
    const payload = await response.json().catch(() => ({}));
    setSubmitting(false);

    if (!response.ok) {
      setError(payload.error ?? 'Could not send reply');
      return;
    }

    setMessage('');
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 rounded-lg border border-gray-200 bg-white p-4">
      <h2 className="text-sm font-medium text-gray-900">Reply to customer</h2>
      <p className="mt-1 text-xs text-gray-500">
        Your reply is saved and emailed to the customer via Gmail.
      </p>
      {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
      <textarea
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        rows={5}
        maxLength={5000}
        required
        placeholder="Write your reply…"
        className="mt-3 block w-full rounded border border-gray-300 px-3 py-2 text-sm"
        aria-label="Reply message"
      />
      <button
        type="submit"
        disabled={submitting || !message.trim()}
        className="mt-3 rounded bg-green-800 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {submitting ? 'Sending…' : 'Send reply'}
      </button>
    </form>
  );
}