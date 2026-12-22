/**
 * @file ClientProposalCard.tsx
 * @module portal
 * @tags @tag:ui:card @tag:flow:client-portal @tag:data:presales_proposals
 * @summary Tarjeta de propuesta pre-venta publicada en /portal con estimación y maqueta visual interactiva.
 */
'use client';

import { ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { MockupPreviewFrame } from '@/components/presales/MockupPreviewFrame';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { ClientPresalesProposal } from '@/lib/brain/presales.client';

interface ClientProposalCardProps {
  proposal: ClientPresalesProposal;
}

export function ClientProposalCard({ proposal }: ClientProposalCardProps) {
  const [expanded, setExpanded] = useState(true);
  const currencySymbol = proposal.budget_currency === 'USD' ? '$' : '€';

  return (
    <div className="mt-3 rounded-xl border border-accent/30 bg-accent/5 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge tone="info">
            <Sparkles className="h-3 w-3" />
            Propuesta disponible
          </StatusBadge>
          <span className="text-sm font-semibold">{proposal.title}</span>
          <StatusBadge>Complejidad {proposal.complexity}</StatusBadge>
          <StatusBadge>
            {proposal.estimated_weeks_min}–{proposal.estimated_weeks_max} semanas
          </StatusBadge>
          {proposal.show_budget_to_client &&
            proposal.budget_min !== null &&
            proposal.budget_max !== null && (
              <StatusBadge tone="success">
                Orientativo: {proposal.budget_min.toLocaleString('es-ES')}–
                {proposal.budget_max.toLocaleString('es-ES')} {currencySymbol}
              </StatusBadge>
            )}
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1 rounded-lg border border-border bg-bg px-2.5 py-1 text-xs font-medium hover:bg-surface-muted"
        >
          {expanded ? (
            <>
              Ocultar <ChevronUp className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              Ver propuesta y maqueta <ChevronDown className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </div>

      {expanded && (
        <div className="space-y-4 pt-1">
          <div className="whitespace-pre-wrap rounded-lg border border-border bg-bg p-3.5 text-xs leading-relaxed text-fg">
            {proposal.estimation_md}
          </div>

          {proposal.mockup_html && (
            <div className="space-y-2">
              <div className="text-xs font-semibold">Maqueta visual interactiva</div>
              <MockupPreviewFrame html={proposal.mockup_html} title={proposal.title} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
