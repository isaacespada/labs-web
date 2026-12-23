/**
 * @file PresalesUrlForm.tsx
 * @module presales
 * @tags @tag:ui:component @tag:flow:presales-studio
 * @summary Formulario "Desde URL" para auditar una web existente y generar propuesta + prototipo.
 */
'use client';

import { Sparkles } from 'lucide-react';
import type { FormEvent } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import type {
  PresalesAsyncTask,
  PresalesCurrency,
  PresalesQualityTier,
} from '@/lib/brain/presales.client';
import { PresalesTierSelector } from './PresalesTierSelector';

interface PresalesUrlFormProps {
  websiteUrl: string;
  urlOwnerNote: string;
  currency: PresalesCurrency;
  qualityTier: PresalesQualityTier;
  autoGenerateMockup: boolean;
  generating: boolean;
  activeTask: PresalesAsyncTask | null;
  onWebsiteUrlChange: (v: string) => void;
  onOwnerNoteChange: (v: string) => void;
  onCurrencyChange: (v: PresalesCurrency) => void;
  onQualityTierChange: (v: PresalesQualityTier) => void;
  onAutoGenerateMockupChange: (v: boolean) => void;
  onSubmit: (e: FormEvent) => void;
}

export function PresalesUrlForm({
  websiteUrl,
  urlOwnerNote,
  currency,
  qualityTier,
  autoGenerateMockup,
  generating,
  activeTask,
  onWebsiteUrlChange,
  onOwnerNoteChange,
  onCurrencyChange,
  onQualityTierChange,
  onAutoGenerateMockupChange,
  onSubmit,
}: PresalesUrlFormProps) {
  const isRunning = generating || activeTask?.kind === 'from_url';
  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <p className="text-[11px] leading-relaxed text-fg-muted">
        Pega la web actual de cualquier negocio (ej. una cerería, clínica o tienda) para auditarla y
        generar una propuesta de rediseño + maqueta mejorada con su marca real.
      </p>
      <div>
        <label className="mb-1 block text-xs font-medium text-fg-muted">URL de la web actual *</label>
        <input
          type="url"
          required
          placeholder="https://negocioejemplo.es"
          value={websiteUrl}
          onChange={(e) => onWebsiteUrlChange(e.target.value)}
          className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-xs"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-fg-muted">
          Contexto comercial opcional
        </label>
        <textarea
          rows={3}
          placeholder="Ej. Cerería artesanal en mi edificio, su web actual es de 2005 y queremos proponer venta online de velas y encargos para cofradías..."
          value={urlOwnerNote}
          onChange={(e) => onOwnerNoteChange(e.target.value)}
          className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-xs"
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-[11px] text-fg-muted">Divisa rango</label>
          <select
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value as PresalesCurrency)}
            className="w-full rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs"
          >
            <option value="EUR">EUR (€)</option>
            <option value="USD">USD ($)</option>
          </select>
        </div>
        <label className="flex cursor-pointer items-center gap-1.5 pt-4 text-[11px] text-fg-muted">
          <input
            type="checkbox"
            checked={autoGenerateMockup}
            onChange={(e) => onAutoGenerateMockupChange(e.target.checked)}
            className="h-3.5 w-3.5 rounded accent-accent"
          />
          <span>Crear maqueta ya</span>
        </label>
      </div>
      <PresalesTierSelector
        value={qualityTier}
        onChange={onQualityTierChange}
        disabled={Boolean(activeTask)}
      />
      <ActionButton
        type="submit"
        loading={isRunning}
        disabled={Boolean(activeTask)}
        className="w-full"
      >
        <Sparkles className="h-4 w-4" />
        {isRunning
          ? activeTask?.stage || 'Analizando y diseñando...'
          : `${autoGenerateMockup ? 'Auditar web y crear maqueta' : 'Auditar web y estimar'} (Tier ${qualityTier})`}
      </ActionButton>
    </form>
  );
}
