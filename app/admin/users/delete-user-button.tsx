'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { DeleteIconButton } from '@/app/components/icon-actions';

export function DeleteUserButton({ userId }: { userId: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleClick() {
    const confirmed = window.confirm('Delete this user? This action cannot be undone.');
    if (!confirmed) return;

    setDeleting(true);
    const response = await fetch(`/api/users/${userId}`, { method: 'DELETE' });
    const payload = await response.json().catch(() => ({}));
    setDeleting(false);

    if (!response.ok) {
      window.alert(payload.error ?? 'Could not delete user');
      return;
    }

    router.push('/admin/users');
    router.refresh();
  }

  return (
    <DeleteIconButton label="Delete user" onClick={handleClick} pending={deleting} />
  );
}