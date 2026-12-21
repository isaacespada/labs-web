/**
 * @file ActionButton.tsx
 * @module ui
 * @tags @tag:ui:button @tag:flow:core @tag:data:ui
 * @summary Botón canónico con variantes y estado de carga para acciones web.
 */
'use client';

import { Loader2 } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  loading?: boolean;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-accent-fg hover:opacity-90 border border-transparent',
  secondary: 'bg-surface text-fg border border-border hover:bg-surface-muted',
  ghost: 'bg-transparent text-fg-muted hover:text-fg hover:bg-surface-muted border border-transparent',
  danger:
    'bg-red-600/10 text-red-600 dark:text-red-400 border border-red-500/30 hover:bg-red-600/20',
};

export function ActionButton({
  variant = 'primary',
  loading = false,
  disabled,
  className,
  children,
  ...props
}: ActionButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50',
        variantClasses[variant],
        className,
      )}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
