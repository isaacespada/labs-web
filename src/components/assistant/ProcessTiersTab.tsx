/**
 * @file ProcessTiersTab.tsx
 * @module assistant
 * @tags @tag:ui:component @tag:flow:living-brain
 * @summary Pestaña visual en /brain/assistant para gestionar los Tiers dinámicos (C/B/A + reserva S Venom) por proceso.
 */
'use client';

import { Lock, Sliders } from 'lucide-react';
import type { ProcessTierConfig } from '@/lib/brain/living-brain.client';

export type EditableBrainTier = 'C' | 'B' | 'A';

interface ProcessTiersTabProps {
  tiers: ProcessTierConfig[];
  busyKey: string | null;
  onChangeTier: (processKey: string, label: string, tier: EditableBrainTier) => void;
}

const TIER_CHOICES: Array<{
  id: EditableBrainTier;
  label: string;
  hint: string;
}> = [
  { id: 'C', label: 'Tier C', hint: 'Gratis primero · respaldo económico' },
  { id: 'B', label: 'Tier B', hint: 'Pro · Claude Sonnet / Gemini Flash' },
  { id: 'A', label: 'Tier A', hint: 'Hardcore · Claude Opus / Gemini Pro' },
];

export function ProcessTiersTab({ tiers, busyKey, onChangeTier }: ProcessTiersTabProps) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-fg-muted">
        <p className="inline-flex items-center gap-1.5">
          <Sliders className="h-3.5 w-3.5 text-accent" />
          Tier por defecto de cada proceso del Cerebro (también editable por Telegram o sobrescribible
          por turno con <code>/tier-c</code>, <code>/pro</code> o <code>/hardcore</code>).
        </p>
        <span className="inline-flex items-center gap-1 rounded-md border border-border bg-bg px-2 py-0.5 text-[10px] text-fg-muted">
          <Lock className="h-3 w-3" />
          Tier S · reservado para Venom
        </span>
      </div>

      {tiers.length === 0 ? (
        <p className="text-xs text-fg-muted">
          No se pudieron cargar los tiers de proceso. Comprueba que la migración de Fase 2 esté aplicada.
        </p>
      ) : (
        <div className="grid gap-2.5 md:grid-cols-2">
          {tiers.map((item) => {
            const isBusy = busyKey === `tier:${item.process_key}`;
            const anyTierBusy = Boolean(busyKey?.startsWith('tier:'));
            return (
              <div
                key={item.process_key}
                className="flex flex-col justify-between gap-2.5 rounded-lg border border-border bg-bg p-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-xs font-semibold text-fg">{item.label}</span>
                    <span className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] text-fg-muted">
                      {item.process_key}
                    </span>
                  </div>
                  {item.description && (
                    <p className="text-[11px] leading-relaxed text-fg-muted">{item.description}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="grid grid-cols-4 gap-1 rounded-lg border border-border bg-surface p-0.5">
                    {TIER_CHOICES.map((choice) => {
                      const active = item.default_tier === choice.id;
                      const activeClass =
                        choice.id === 'A'
                          ? 'bg-amber-500/20 font-semibold text-amber-300 ring-1 ring-amber-400/40'
                          : 'bg-accent font-semibold text-accent-fg';
                      return (
                        <button
                          key={choice.id}
                          type="button"
                          disabled={anyTierBusy || active}
                          title={choice.hint}
                          onClick={() => onChangeTier(item.process_key, item.label, choice.id)}
                          className={`rounded-md px-2 py-1 text-[11px] transition ${
                            active ? activeClass : 'text-fg-muted hover:text-fg'
                          } disabled:cursor-default ${anyTierBusy && !active ? 'opacity-40' : ''}`}
                        >
                          {choice.label}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      disabled
                      title="Tier S (delegación multi-agente a Venom / La Churrería) reservado para la próxima fase"
                      className="inline-flex cursor-not-allowed items-center justify-center gap-0.5 rounded-md px-2 py-1 text-[10px] text-fg-muted/50"
                    >
                      <Lock className="h-2.5 w-2.5" />S
                    </button>
                  </div>

                  <span className="font-mono text-[10px] text-fg-muted">
                    {isBusy ? 'guardando…' : `por ${item.updated_by}`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
