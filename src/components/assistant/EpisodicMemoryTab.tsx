/**
 * @file EpisodicMemoryTab.tsx
 * @module assistant
 * @tags @tag:ui:component @tag:flow:living-brain
 * @summary Pestaña de Memoria Episódica (pgvector 0 €) con borrado individual y disparo manual de reflexión.
 */
'use client';

import { Clock, Sparkles, Trash2 } from 'lucide-react';
import { ActionButton } from '@/components/ui/ActionButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { EpisodicMemoryItem } from '@/lib/brain/living-brain.client';

interface EpisodicMemoryTabProps {
  episodic: EpisodicMemoryItem[];
  busyId: string | null;
  reflecting: boolean;
  canReflect: boolean;
  onReflectNow: () => void;
  onDelete: (id: string) => void;
}

export function EpisodicMemoryTab({
  episodic,
  busyId,
  reflecting,
  canReflect,
  onReflectNow,
  onDelete,
}: EpisodicMemoryTabProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-fg-muted">
          Observaciones, decisiones y preferencias extraídas a 0 € con búsqueda semántica (`pgvector`).
        </p>
        <ActionButton
          type="button"
          variant="secondary"
          loading={reflecting}
          disabled={!canReflect}
          onClick={onReflectNow}
        >
          <Sparkles className="h-3.5 w-3.5" />
          Reflexionar conversación (0 €)
        </ActionButton>
      </div>

      {episodic.length === 0 ? (
        <p className="text-xs text-fg-muted">
          Aún no hay recuerdos episódicos consolidados. Se generan automáticamente cada 4 turnos, en
          el barrido periódico (12 h) o al pulsar Reflexionar.
        </p>
      ) : (
        <div className="space-y-1.5">
          {episodic.slice(0, 12).map((item) => (
            <div
              key={item.id}
              className="flex items-start justify-between gap-2 rounded-lg border border-border bg-bg p-2.5 text-xs"
            >
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-1.5 text-[10px] text-fg-muted">
                  <StatusBadge
                    tone={
                      item.importance === 'critical' || item.importance === 'high'
                        ? 'info'
                        : 'neutral'
                    }
                  >
                    {item.kind}
                  </StatusBadge>
                  <span>{new Date(item.created_at).toLocaleDateString('es-ES')}</span>
                  {item.expires_at ? (
                    <span className="inline-flex items-center gap-0.5">
                      <Clock className="h-3 w-3" /> caduca{' '}
                      {new Date(item.expires_at).toLocaleDateString('es-ES')}
                    </span>
                  ) : (
                    <span>permanente</span>
                  )}
                </div>
                <p className="leading-relaxed text-fg">{item.summary_md}</p>
              </div>
              <button
                type="button"
                disabled={busyId === item.id}
                onClick={() => onDelete(item.id)}
                title="Borrar recuerdo"
                className="rounded p-1 text-fg-muted hover:text-red-500 disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
