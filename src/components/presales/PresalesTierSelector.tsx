/**
 * @file PresalesTierSelector.tsx
 * @module presales
 * @tags @tag:ui:component @tag:flow:presales-studio
 * @summary Selector compacto de Tier IA (C Económico / B Pro / A Hardcore) con coste orientativo y hueco Tier S (Venom).
 */
'use client';

import type { PresalesQualityTier } from '@/lib/brain/presales.client';

interface PresalesTierSelectorProps {
  value: PresalesQualityTier;
  onChange: (tier: PresalesQualityTier) => void;
  compact?: boolean;
  disabled?: boolean;
}

const TIERS: Array<{
  id: PresalesQualityTier;
  label: string;
  sub: string;
  title: string;
}> = [
  {
    id: 'C',
    label: 'Tier C',
    sub: 'Base · ~$0.01',
    title: 'Gratis primero y respaldo económico (para pruebas rápidas o clientes pequeños).',
  },
  {
    id: 'B',
    label: 'Tier B',
    sub: 'Pro · ~$0.10',
    title: 'Claude Sonnet / Gemini Flash — equilibrio recomendado calidad/coste.',
  },
  {
    id: 'A',
    label: 'Tier A',
    sub: 'Opus · ~$0.35',
    title: 'Modo Hardcore (Claude Opus / Gemini Pro) para propuestas comerciales gordas.',
  },
];

export function PresalesTierSelector({
  value,
  onChange,
  compact = false,
  disabled = false,
}: PresalesTierSelectorProps) {
  return (
    <div className={compact ? 'inline-flex items-center gap-1' : 'space-y-1.5'}>
      {!compact && (
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-medium text-fg-muted">Potencia IA (Tier)</label>
          <span className="text-[10px] text-fg-muted/70">Tier S (Venom) · próximamente</span>
        </div>
      )}
      <div
        className={`grid grid-cols-3 gap-1 rounded-lg border border-border bg-bg p-0.5 ${
          compact ? 'text-[10px]' : ''
        }`}
      >
        {TIERS.map((t) => {
          const active = value === t.id;
          return (
            <button
              key={t.id}
              type="button"
              disabled={disabled}
              title={t.title}
              onClick={() => onChange(t.id)}
              className={`rounded-md px-2 py-1 text-center transition ${
                active
                  ? t.id === 'A'
                    ? 'bg-amber-500/20 font-semibold text-amber-300 ring-1 ring-amber-400/40'
                    : 'bg-accent font-semibold text-accent-fg'
                  : 'text-fg-muted hover:text-fg'
              } disabled:opacity-50`}
            >
              <div className={compact ? 'text-[10px] leading-tight' : 'text-[11px] leading-tight'}>
                {t.label}
              </div>
              {!compact && <div className="text-[9px] opacity-80">{t.sub}</div>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
