/**
 * @file ApprovalsTab.tsx
 * @module assistant
 * @tags @tag:ui:component @tag:flow:living-brain
 * @summary Pestaña de aprobaciones Interrupt-and-Resume e historial de acciones del Cerebro Vivo.
 */
'use client';

import { Check, ShieldCheck, X } from 'lucide-react';
import { ActionButton } from '@/components/ui/ActionButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { PendingAction } from '@/lib/brain/living-brain.client';

const STATUS_TONE: Record<
  PendingAction['status'],
  'warning' | 'success' | 'danger' | 'neutral' | 'info'
> = {
  pending: 'warning',
  approved: 'info',
  executed: 'success',
  rejected: 'neutral',
  failed: 'danger',
  expired: 'neutral',
};

interface ApprovalsTabProps {
  actions: PendingAction[];
  filter: 'pending' | 'all';
  busyId: string | null;
  onChangeFilter: (next: 'pending' | 'all') => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

export function ApprovalsTab({
  actions,
  filter,
  busyId,
  onChangeFilter,
  onApprove,
  onReject,
}: ApprovalsTabProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-1.5 text-[11px]">
        <button
          type="button"
          onClick={() => onChangeFilter('pending')}
          className={`rounded-md px-2 py-0.5 ${
            filter === 'pending'
              ? 'bg-surface-muted font-semibold text-fg'
              : 'text-fg-muted hover:text-fg'
          }`}
        >
          Pendientes
        </button>
        <button
          type="button"
          onClick={() => onChangeFilter('all')}
          className={`rounded-md px-2 py-0.5 ${
            filter === 'all'
              ? 'bg-surface-muted font-semibold text-fg'
              : 'text-fg-muted hover:text-fg'
          }`}
        >
          Historial completo
        </button>
      </div>

      {actions.length === 0 ? (
        <p className="text-xs text-fg-muted">
          {filter === 'pending'
            ? 'No hay acciones externas ni de pago esperando aprobación. Las lecturas corren automáticamente a 0 €.'
            : 'Aún no hay historial de acciones aprobadas o rechazadas.'}
        </p>
      ) : (
        actions.map((item) => (
          <div
            key={item.id}
            className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 ${
              item.status === 'pending'
                ? 'border-amber-500/35 bg-amber-500/5'
                : 'border-border bg-bg'
            }`}
          >
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-amber-500" />
                <span className="font-mono text-[11px] text-fg-muted">{item.tool_name}</span>
                <StatusBadge tone={STATUS_TONE[item.status]}>{item.status}</StatusBadge>
                {item.estimated_cost_usd > 0 && (
                  <span className="font-mono text-[11px] text-amber-600 dark:text-amber-400">
                    ≈ ${item.estimated_cost_usd.toFixed(2)} USD
                  </span>
                )}
              </div>
              <p className="text-xs font-medium text-fg">{item.summary_es}</p>
              {item.error_message && (
                <p className="text-[11px] text-red-500">Error: {item.error_message}</p>
              )}
            </div>
            {item.status === 'pending' && (
              <div className="flex items-center gap-1.5">
                <ActionButton
                  type="button"
                  loading={busyId === item.id}
                  onClick={() => onApprove(item.id)}
                >
                  <Check className="h-3.5 w-3.5" />
                  Aprobar y ejecutar
                </ActionButton>
                <ActionButton
                  type="button"
                  variant="secondary"
                  disabled={busyId === item.id}
                  onClick={() => onReject(item.id)}
                >
                  <X className="h-3.5 w-3.5" />
                  Cancelar
                </ActionButton>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
