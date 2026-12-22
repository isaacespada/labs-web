/**
 * @file PresalesBudgetBox.tsx
 * @module presales
 * @tags @tag:ui:component @tag:flow:presales-editor
 * @summary Caja editable de rango económico privado/publicable en el editor de propuestas.
 */
'use client';

import { Eye, Lock } from 'lucide-react';
import type { PresalesCurrency } from '@/lib/brain/presales.client';

interface PresalesBudgetBoxProps {
  currency: PresalesCurrency;
  budgetMin: string;
  budgetMax: string;
  showBudget: boolean;
  onCurrencyChange: (val: PresalesCurrency) => void;
  onBudgetMinChange: (val: string) => void;
  onBudgetMaxChange: (val: string) => void;
  onShowBudgetChange: (val: boolean) => void;
}

export function PresalesBudgetBox({
  currency,
  budgetMin,
  budgetMax,
  showBudget,
  onCurrencyChange,
  onBudgetMinChange,
  onBudgetMaxChange,
  onShowBudgetChange,
}: PresalesBudgetBoxProps) {
  return (
    <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold">
          {showBudget ? (
            <>
              <Eye className="h-3.5 w-3.5 text-emerald-500" />
              <span>Rango orientativo (VISIBLE en /portal al publicar)</span>
            </>
          ) : (
            <>
              <Lock className="h-3.5 w-3.5 text-amber-500" />
              <span>Rango orientativo PRIVADO (solo visible para ti)</span>
            </>
          )}
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={showBudget}
            onChange={(e) => onShowBudgetChange(e.target.checked)}
            className="h-3.5 w-3.5 rounded accent-accent"
          />
          <span>Publicar rango de precio en la ficha del cliente</span>
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-[11px] text-fg-muted">Divisa</label>
          <select
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value as PresalesCurrency)}
            className="w-full rounded-lg border border-border bg-bg px-2.5 py-1.5 text-sm"
          >
            <option value="EUR">EUR (€)</option>
            <option value="USD">USD ($)</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] text-fg-muted">Mínimo orientativo</label>
          <input
            type="number"
            min={0}
            step={100}
            value={budgetMin}
            onChange={(e) => onBudgetMinChange(e.target.value)}
            className="w-full rounded-lg border border-border bg-bg px-3 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] text-fg-muted">Máximo orientativo</label>
          <input
            type="number"
            min={0}
            step={100}
            value={budgetMax}
            onChange={(e) => onBudgetMaxChange(e.target.value)}
            className="w-full rounded-lg border border-border bg-bg px-3 py-1.5 text-sm"
          />
        </div>
      </div>
    </div>
  );
}
