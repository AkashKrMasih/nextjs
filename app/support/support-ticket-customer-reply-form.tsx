'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function SupportTicketCustomerReplyForm({ ticketId }: { ticketId: string }) {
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

    const response = await fetch(`/api/support-tickets/${ticketId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: trimmed }),
    });
    const payload = await response.json().catch(() => ({}));
    setSubmitting(false);

    if (!response.ok) {
      setError(payload.error ?? 'Could not send message');
      return;
    }

    setMessage('');
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-4 border-t border-stone-200 pt-4">
      <label htmlFor={`reply-${ticketId}`} className="block text-xs font-medium text-stone-700">
        Reply to support
      </label>
      {error ? <p className="mt-2 text-xs text-red-600">{error}</p> : null}
      <textarea
        id={`reply-${ticketId}`}
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        rows={3}
        maxLength={5000}
        required
        placeholder="Add a follow-up message…"
        className="mt-2 block w-full rounded border border-stone-300 px-3 py-2 text-sm"
      />
      <button
        type="submit"
        disabled={submitting || !message.trim()}
        className="mt-2 rounded border border-green-800 bg-white px-3 py-1.5 text-sm font-medium text-green-800 disabled:opacity-50"
      >
        {submitting ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}