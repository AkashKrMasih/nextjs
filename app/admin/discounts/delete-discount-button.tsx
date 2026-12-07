'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { DeleteIconButton } from '@/app/components/icon-actions';

export function DeleteDiscountButton({ id }: { id: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleClick() {
    if (!window.confirm('Delete this discount code?')) return;
    setDeleting(true);
    const response = await fetch(`/api/discounts/${id}`, { method: 'DELETE' });
    const payload = await response.json().catch(() => ({}));
    setDeleting(false);
    if (!response.ok) {
      window.alert(payload.error ?? 'Could not delete discount');
      return;
    }
    router.refresh();
  }

  return (
    <DeleteIconButton label="Delete discount" onClick={handleClick} pending={deleting} />
  );
}