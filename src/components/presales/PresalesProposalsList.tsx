/**
 * @file PresalesProposalsList.tsx
 * @module presales
 * @tags @tag:ui:component @tag:flow:presales-studio
 * @summary Listado lateral de propuestas generadas en Pre-venta IA.
 */
'use client';

import { StatusBadge } from '@/components/ui/StatusBadge';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import type { ClientLead } from '@/lib/brain/brain.schemas';
import type { PresalesProposal } from '@/lib/brain/presales.client';

interface PresalesProposalsListProps {
  proposals: PresalesProposal[];
  selectedProposalId: string | null;
  leadMap: Map<string, ClientLead>;
  onSelect: (proposal: PresalesProposal) => void;
}

export function PresalesProposalsList({
  proposals,
  selectedProposalId,
  leadMap,
  onSelect,
}: PresalesProposalsListProps) {
  return (
    <SurfaceCard className="space-y-2">
      <div className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
        Propuestas ({proposals.length})
      </div>
      {proposals.length === 0 ? (
        <p className="py-4 text-center text-xs text-fg-muted">
          Aún no has generado propuestas.
        </p>
      ) : (
        <div className="space-y-1.5">
          {proposals.map((p) => {
            const lead = leadMap.get(p.lead_id);
            const active = p.id === selectedProposalId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelect(p)}
                className={`w-full rounded-lg border p-2.5 text-left transition ${
                  active
                    ? 'border-accent bg-accent/10'
                    : 'border-border/70 bg-bg hover:bg-surface-muted'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge tone={p.status === 'published' ? 'success' : 'warning'}>
                    {p.status === 'published' ? 'Publicada' : 'Borrador'}
                  </StatusBadge>
                  <span className="font-mono text-[10px] text-fg-muted">
                    {p.complexity} · {p.estimated_weeks_min}-{p.estimated_weeks_max} sem
                  </span>
                </div>
                <div className="mt-1 truncate text-xs font-semibold">{p.title}</div>
                <div className="mt-0.5 truncate text-[11px] text-fg-muted">
                  {lead ? `${lead.full_name} · ${lead.company_or_project || lead.email}` : p.lead_id}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </SurfaceCard>
  );
}
