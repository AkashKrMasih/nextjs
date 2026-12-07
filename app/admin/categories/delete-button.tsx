"use client";

import { useTransition } from "react";
import { DeleteIconButton } from "@/app/components/icon-actions";
import { deleteCategory } from "./actions";

export function DeleteCategoryButton({
                                       id,
                                       name,
                                       disabled,
                                       disabledReason,
                                     }: {
  id: number;
  name: string;
  disabled?: boolean;
  disabledReason?: string;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <DeleteIconButton
      label={`Delete ${name}`}
      disabled={disabled}
      pending={isPending}
      className={
        disabled
          ? "cursor-not-allowed text-gray-300 hover:bg-transparent hover:text-gray-300"
          : undefined
      }
      onClick={() => {
        if (disabled) return;
        if (confirm(`Delete category "${name}"? This cannot be undone.`)) {
          startTransition(() => {
            deleteCategory(id);
          });
        }
      }}
    />
  );
}