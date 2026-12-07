'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { DeleteIconButton } from '@/app/components/icon-actions';

export function DeletePromotionButton({ id }: { id: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleClick() {
    if (!window.confirm('Delete this home page promotion?')) return;
    setDeleting(true);
    const response = await fetch(`/api/home-page-promotions/${id}`, { method: 'DELETE' });
    const payload = await response.json().catch(() => ({}));
    setDeleting(false);
    if (!response.ok) {
      window.alert(payload.error ?? 'Could not delete promotion');
      return;
    }
    router.refresh();
  }

  return (
    <DeleteIconButton
      label="Delete home page promotion"
      onClick={handleClick}
      pending={deleting}
    />
  );
}