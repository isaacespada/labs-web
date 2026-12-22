/**
 * @file PublicPreviewPage.tsx
 * @module presales
 * @tags @tag:ui:screen @tag:flow:public-presales-preview @tag:data:presales_proposals
 * @summary Vista compartible sin login (/preview/[token]) para presentar rediseños y maquetas interactivas por WhatsApp.
 */
'use client';

import { ArrowRight, ExternalLink, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { MockupPreviewFrame } from '@/components/presales/MockupPreviewFrame';
import { EspadaWorksLogo } from '@/components/ui/EspadaWorksLogo';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import { ThemeToggleButton } from '@/components/ui/ThemeToggleButton';
import { presalesApi, type ClientPresalesProposal } from '@/lib/brain/presales.client';

interface PublicPreviewPageProps {
  token: string;
}

export function PublicPreviewPage({ token }: PublicPreviewPageProps) {
  const [proposal, setProposal] = useState<ClientPresalesProposal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const data = await presalesApi.fetchPublicPreview(token);
        setProposal(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Enlace de presentación no disponible.');
      } finally {
        setLoading(false);
      }
    })();
  }, [token]);

  const currencySymbol = proposal?.budget_currency === 'USD' ? '$' : '€';

  return (
    <div className="min-h-screen bg-bg text-fg">
      <header className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-fg">
              <EspadaWorksLogo className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <div className="text-sm font-semibold">EspadaWorks</div>
              <div className="font-mono text-[11px] text-fg-muted">
                Propuesta de Rediseño y Maqueta Interactiva
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <ThemeToggleButton />
            <Link
              href="/#solicitar"
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-medium text-accent-fg hover:opacity-90"
            >
              Solicitar puesta en marcha
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        {loading ? (
          <SurfaceCard className="py-16 text-center text-sm text-fg-muted">
            Cargando propuesta interactiva de EspadaWorks...
          </SurfaceCard>
        ) : error || !proposal ? (
          <SurfaceCard className="py-16 text-center space-y-3">
            <div className="text-base font-semibold">Presentación no disponible</div>
            <p className="text-sm text-fg-muted">
              {error ?? 'Este enlace puede haber caducado o sido revocado por el propietario.'}
            </p>
            <div className="pt-2">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-accent-fg"
              >
                Ir a EspadaWorks
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </SurfaceCard>
        ) : (
          <>
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge tone="info">
                  <Sparkles className="h-3 w-3" />
                  Propuesta preparada a medida
                </StatusBadge>
                <StatusBadge>Complejidad {proposal.complexity}</StatusBadge>
                <StatusBadge>
                  Plazo orientativo: {proposal.estimated_weeks_min}–{proposal.estimated_weeks_max}{' '}
                  semanas
                </StatusBadge>
                {proposal.show_budget_to_client &&
                  proposal.budget_min !== null &&
                  proposal.budget_max !== null && (
                    <StatusBadge tone="success">
                      Inversión orientativa: {proposal.budget_min.toLocaleString('es-ES')}–
                      {proposal.budget_max.toLocaleString('es-ES')} {currencySymbol}
                    </StatusBadge>
                  )}
              </div>

              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{proposal.title}</h1>

              {proposal.source_website_url && (
                <a
                  href={proposal.source_website_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-fg-muted underline underline-offset-4 hover:text-fg"
                >
                  Web actual analizada: {proposal.source_website_url}
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>

            {proposal.mockup_html && (
              <SurfaceCard className="space-y-3">
                <h2 className="text-base font-semibold">Maqueta Visual Interactiva</h2>
                <MockupPreviewFrame html={proposal.mockup_html} title={proposal.title} />
              </SurfaceCard>
            )}

            <SurfaceCard className="space-y-3">
              <h2 className="text-base font-semibold">Auditoría, Alcance y Plan de Fases</h2>
              <div className="whitespace-pre-wrap text-sm leading-relaxed text-fg-muted">
                {proposal.estimation_md}
              </div>
            </SurfaceCard>

            <SurfaceCard className="flex flex-wrap items-center justify-between gap-4 border-accent/40 bg-accent/5">
              <div>
                <div className="text-sm font-semibold">
                  ¿Te gustaría convertir esta maqueta en tu web o producto real?
                </div>
                <p className="mt-0.5 text-xs text-fg-muted">
                  En EspadaWorks construimos y evolucionamos software con nuestra fábrica
                  autónoma Venom, entregas semanales y calidad verificada.
                </p>
              </div>
              <Link
                href="/#solicitar"
                className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-xs font-semibold text-accent-fg hover:opacity-90"
              >
                Quiero lanzarlo con EspadaWorks
                <ArrowRight className="h-4 w-4" />
              </Link>
            </SurfaceCard>
          </>
        )}
      </main>
    </div>
  );
}
