/**
 * @file DialogModal.tsx
 * @module ui
 * @tags @tag:ui:modal @tag:flow:core @tag:data:ui
 * @summary Envoltorio canónico de modal web para formularios de creación y edición.
 */
'use client';

import { X } from 'lucide-react';
import type { ReactNode } from 'react';

interface DialogModalProps {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
}

export function DialogModal({
  open,
  title,
  description,
  onClose,
  children,
}: DialogModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-2xl">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-fg">{title}</h2>
            {description && <p className="mt-1 text-sm text-fg-muted">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="rounded-lg p-1.5 text-fg-muted hover:bg-surface-muted hover:text-fg"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
