import Link from 'next/link';
import { Loader2, Pencil, Trash2 } from 'lucide-react';
import { cn } from '@/app/components/ui/utils';

export const editIconActionClass =
  'inline-flex rounded p-1.5 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 disabled:opacity-50';

export const deleteIconActionClass =
  'inline-flex rounded p-1.5 text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50';

export function EditIconLink({
  href,
  label,
  className,
}: {
  href: string;
  label: string;
  className?: string;
}) {
  return (
    <Link href={href} aria-label={label} className={cn(editIconActionClass, className)}>
      <Pencil className="size-3.5" aria-hidden />
    </Link>
  );
}

export function EditIconButton({
  label,
  onClick,
  disabled,
  className,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(editIconActionClass, className)}
    >
      <Pencil className="size-3.5" aria-hidden />
    </button>
  );
}

export function DeleteIconButton({
  label,
  onClick,
  disabled,
  pending,
  className,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  pending?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled || pending}
      className={cn(deleteIconActionClass, className)}
    >
      {pending ? (
        <Loader2 className="size-3.5 animate-spin" aria-hidden />
      ) : (
        <Trash2 className="size-3.5" aria-hidden />
      )}
    </button>
  );
}