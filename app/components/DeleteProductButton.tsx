'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { DeleteIconButton } from '@/app/components/icon-actions';

export function DeleteProductButton({ id, name }: { id: number; name: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!window.confirm(`Delete “${name}”? This cannot be undone.`)) return;
    setDeleting(true);
    const response = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    if (!response.ok) {
      setDeleting(false);
      window.alert('Could not delete this product.');
      return;
    }
    router.push('/');
    router.refresh();
  }

  return (
    <DeleteIconButton
      label={`Delete ${name}`}
      onClick={handleDelete}
      pending={deleting}
    />
  );
}