'use client';

import { useTransition } from 'react';
import { DeleteIconButton } from '@/app/components/icon-actions';
import { deleteProduct } from './actions';

export function DeleteProductButton({ id, name }: { id: number; name: string }) {
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    if (!window.confirm(`Delete "${name}"? This can't be undone.`)) {
      return;
    }
    startTransition(async () => {
      await deleteProduct(id);
    });
  }

  return (
    <DeleteIconButton
      label={`Delete ${name}`}
      onClick={handleClick}
      pending={isPending}
    />
  );
}
