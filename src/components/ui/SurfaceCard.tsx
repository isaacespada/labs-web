/**
 * @file SurfaceCard.tsx
 * @module ui
 * @tags @tag:ui:card @tag:flow:core @tag:data:ui
 * @summary Tarjeta canónica de superficie para vistas públicas y panel /brain.
 */
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface SurfaceCardProps {
  children: ReactNode;
  className?: string;
}

export function SurfaceCard({ children, className }: SurfaceCardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-surface p-5 shadow-sm transition-colors',
        className,
      )}
    >
      {children}
    </div>
  );
}
