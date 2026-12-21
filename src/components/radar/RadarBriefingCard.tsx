/**
 * @file RadarBriefingCard.tsx
 * @module radar
 * @tags @tag:ui:card @tag:flow:radar-briefings @tag:data:radar_briefings
 * @summary Tarjeta del último briefing diario del Radar con historial colapsable y disparo manual.
 */
'use client';

import { BellOff, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import type { RadarBriefing } from '@/lib/brain/brain.schemas';

interface RadarBriefingCardProps {
  briefings: RadarBriefing[];
  generating: boolean;
  onGenerate: () => void;
}

export function RadarBriefingCard({
  briefings,
  generating,
  onGenerate,
}: RadarBriefingCardProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const current = briefings.find((b) => b.id === selectedId) ?? briefings[0] ?? null;

  return (
    <SurfaceCard className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold">Briefing Diario (08:30 España)</h2>
            <StatusBadge tone="neutral">
              <BellOff className="h-3 w-3" />
              Silencio 20:30–08:30
            </StatusBadge>
          </div>
          <p className="mt-1 text-xs text-fg-muted">
            Las alertas críticas después de las 20:30 no interrumpen por Telegram y se consolidan en
            el briefing de las 08:30.
          </p>
        </div>

        <ActionButton variant="secondary" loading={generating} onClick={onGenerate}>
          <Sparkles className="h-4 w-4" />
          Generar briefing ahora
        </ActionButton>
      </div>

      {!current ? (
        <div className="rounded-lg border border-dashed border-border p-4 text-xs text-fg-muted">
          Aún no se ha generado ningún briefing. Escanea las fuentes y pulsa{' '}
          <strong className="text-fg">Generar briefing ahora</strong> para crear el primero.
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
            <div className="text-sm font-medium">{current.title}</div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge tone={current.critical_count > 0 ? 'danger' : 'neutral'}>
                {current.critical_count} críticas
              </StatusBadge>
              <StatusBadge tone={current.high_count > 0 ? 'warning' : 'neutral'}>
                {current.high_count} altas
              </StatusBadge>
              <StatusBadge tone="info">{current.items_count} señales</StatusBadge>
              {current.sent_via_telegram_at && (
                <StatusBadge tone="success">Enviado a Telegram</StatusBadge>
              )}
            </div>
          </div>

          <div className="whitespace-pre-wrap rounded-lg bg-surface-muted/60 p-4 text-sm leading-relaxed">
            {current.summary_md}
          </div>

          {briefings.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs text-fg-muted">Anteriores:</span>
              {briefings.slice(0, 6).map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedId(b.id)}
                  className={`rounded-md border px-2 py-1 text-xs transition ${
                    b.id === current.id
                      ? 'border-accent bg-accent text-accent-fg'
                      : 'border-border bg-surface text-fg-muted hover:text-fg'
                  }`}
                >
                  {new Date(b.created_at).toLocaleDateString('es-ES', {
                    day: '2-digit',
                    month: 'short',
                  })}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </SurfaceCard>
  );
}
