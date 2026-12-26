/**
 * @file PresalesLeadForm.tsx
 * @module presales
 * @tags @tag:ui:component @tag:flow:presales-studio
 * @summary Formulario "Desde solicitud" para generar estimación de alcance desde un lead existente.
 */
'use client';

import { ShieldAlert, Sparkles, Upload } from 'lucide-react';
import type { ChangeEvent, FormEvent } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import type { ClientLead } from '@/lib/brain/brain.schemas';
import type { PresalesCurrency, PresalesQualityTier } from '@/lib/brain/presales.client';
import { PresalesTierSelector } from './PresalesTierSelector';

interface PresalesLeadFormProps {
  leads: ClientLead[];
  selectedLeadId: string;
  briefMd: string;
  currency: PresalesCurrency;
  confidentialMode: boolean;
  qualityTier: PresalesQualityTier;
  generating: boolean;
  onLeadChange: (leadId: string) => void;
  onBriefChange: (value: string) => void;
  onBriefFileUpload: (e: ChangeEvent<HTMLInputElement>) => void;
  onCurrencyChange: (v: PresalesCurrency) => void;
  onConfidentialModeChange: (v: boolean) => void;
  onQualityTierChange: (v: PresalesQualityTier) => void;
  onSubmit: (e: FormEvent) => void;
}

export function PresalesLeadForm({
  leads,
  selectedLeadId,
  briefMd,
  currency,
  confidentialMode,
  qualityTier,
  generating,
  onLeadChange,
  onBriefChange,
  onBriefFileUpload,
  onCurrencyChange,
  onConfidentialModeChange,
  onQualityTierChange,
  onSubmit,
}: PresalesLeadFormProps) {
  if (leads.length === 0) {
    return (
      <p className="text-xs text-fg-muted">
        No hay solicitudes comerciales todavía. Cuando llegue una solicitud en `/`, podrás generar
        aquí su propuesta.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div>
        <label className="mb-1 block text-xs font-medium text-fg-muted">Solicitud de cliente</label>
        <select
          value={selectedLeadId}
          onChange={(e) => onLeadChange(e.target.value)}
          className="w-full rounded-lg border border-border bg-bg px-2.5 py-2 text-xs"
        >
          {leads.map((l) => (
            <option key={l.id} value={l.id}>
              {l.company_or_project || l.full_name} ({l.email})
            </option>
          ))}
        </select>
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between">
          <label className="text-xs font-medium text-fg-muted">Brief / documentación</label>
          <label className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-accent hover:underline">
            <Upload className="h-3 w-3" />
            Subir .md/.txt
            <input
              type="file"
              accept=".md,.txt,text/markdown,text/plain"
              onChange={onBriefFileUpload}
              className="hidden"
            />
          </label>
        </div>
        <textarea
          rows={5}
          placeholder="Pega aquí la documentación del cliente (si ya la adjuntó en su solicitud aparece cargada)..."
          value={briefMd}
          onChange={(e) => onBriefChange(e.target.value)}
          className="w-full rounded-lg border border-border bg-bg px-3 py-2 font-mono text-xs"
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
            checked={confidentialMode}
            onChange={(e) => onConfidentialModeChange(e.target.checked)}
            className="h-3.5 w-3.5 rounded accent-accent"
          />
          <span className="inline-flex items-center gap-1">
            <ShieldAlert className="h-3 w-3" />
            NDA (zero-retention)
          </span>
        </label>
      </div>

      <PresalesTierSelector value={qualityTier} onChange={onQualityTierChange} />

      <ActionButton type="submit" loading={generating} className="w-full">
        <Sparkles className="h-4 w-4" />
        {generating ? 'Estimando...' : `Generar Estimación IA (Tier ${qualityTier})`}
      </ActionButton>
    </form>
  );
}
