/**
 * @file PortalProjectsPage.tsx
 * @module portal
 * @tags @tag:ui:screen @tag:flow:client-portal @tag:data:client_projects
 * @summary Hub del cliente: seguimiento en vivo de sus solicitudes y acceso directo a sus servicios contratados (Venom HQ).
 */
'use client';

import { ArrowRight, ExternalLink, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import { brainApi } from '@/lib/brain/brain.client';
import type { ClientLead, ClientLeadStatus, ClientProject } from '@/lib/brain/brain.schemas';
import { presalesApi, type ClientPresalesProposal } from '@/lib/brain/presales.client';
import { ClientProposalCard } from './ClientProposalCard';

const leadStatusMeta: Record<
  ClientLeadStatus,
  { label: string; tone: 'warning' | 'info' | 'success' | 'danger' }
> = {
  pending: { label: 'En revisión', tone: 'warning' },
  contacted: { label: 'En conversación', tone: 'info' },
  approved: { label: 'Aprobada', tone: 'success' },
  rejected: { label: 'No admitida', tone: 'danger' },
};

export function PortalProjectsPage() {
  const [projects, setProjects] = useState<ClientProject[]>([]);
  const [leads, setLeads] = useState<ClientLead[]>([]);
  const [proposals, setProposals] = useState<ClientPresalesProposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const [myProjects, myLeads, myProposals] = await Promise.all([
          brainApi.listMyPortalProjects(),
          brainApi.listMyPortalLeads(),
          presalesApi.listMyPublished(),
        ]);
        setProjects(myProjects);
        setLeads(myLeads);
        setProposals(myProposals);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'No se pudo cargar tu portal');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return <div className="text-sm text-fg-muted">Cargando tu Portal de Cliente...</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tu Portal de Isakespada Labs</h1>
          <p className="mt-1 text-sm text-fg-muted">
            Sigue el estado de tus solicitudes y accede al Panel de Control privado de tus servicios
            contratados.
          </p>
        </div>
        <Link
          href="/#solicitar"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-medium hover:bg-surface-muted"
        >
          Nueva solicitud
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {error && (
        <SurfaceCard className="border-red-500/30 bg-red-500/5 text-sm text-red-600 dark:text-red-400">
          {error}
        </SurfaceCard>
      )}

      {/* Servicios contratados activos */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold">Servicios contratados ({projects.length})</h2>
        {projects.length === 0 ? (
          <SurfaceCard className="py-8 text-center text-sm text-fg-muted">
            Aún no tienes servicios activos asignados. Cuando tu solicitud sea aprobada y tu
            instancia de Venom esté lista, aparecerá aquí tu acceso directo.
          </SurfaceCard>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {projects.map((p) => (
              <SurfaceCard key={p.id} className="flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge tone={p.status === 'active' ? 'success' : 'neutral'}>
                      {p.status}
                    </StatusBadge>
                    <StatusBadge tone="info">
                      <ShieldCheck className="h-3 w-3" />
                      {p.service_name} · {p.venom_version}
                    </StatusBadge>
                  </div>
                  <h3 className="text-lg font-semibold">{p.name}</h3>
                  {p.summary && <p className="text-sm text-fg-muted">{p.summary}</p>}
                </div>

                <div className="pt-2">
                  {p.control_panel_url ? (
                    <a
                      href={p.control_panel_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-accent-fg transition hover:opacity-90"
                    >
                      Abrir Panel de Control de Venom
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <span className="inline-block rounded-lg border border-dashed border-border px-3 py-2 text-xs text-fg-muted">
                      Activando tu instancia dedicada de Venom...
                    </span>
                  )}
                </div>
              </SurfaceCard>
            ))}
          </div>
        )}
      </section>

      {/* Solicitudes enviadas con este email */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold">Mis solicitudes ({leads.length})</h2>
        {leads.length === 0 ? (
          <SurfaceCard className="py-8 text-center text-sm text-fg-muted">
            No tienes solicitudes asociadas a tu correo todavía. Puedes enviar una desde{' '}
            <Link href="/#solicitar" className="underline underline-offset-4">
              la página principal
            </Link>
            .
          </SurfaceCard>
        ) : (
          <div className="space-y-3">
            {leads.map((lead) => {
              const meta = leadStatusMeta[lead.status];
              const leadProposals = proposals.filter((p) => p.lead_id === lead.id);
              return (
                <SurfaceCard key={lead.id} className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge tone={meta.tone}>{meta.label}</StatusBadge>
                      <span className="text-sm font-semibold">
                        {lead.company_or_project || 'Solicitud Venom'}
                      </span>
                      {lead.tech_stack && <StatusBadge>{lead.tech_stack}</StatusBadge>}
                    </div>
                    <span className="font-mono text-[11px] text-fg-muted">
                      {new Date(lead.created_at).toLocaleDateString('es-ES')}
                    </span>
                  </div>
                  <p className="whitespace-pre-line text-xs text-fg-muted">{lead.message}</p>
                  {leadProposals.map((proposal) => (
                    <ClientProposalCard key={proposal.id} proposal={proposal} />
                  ))}
                </SurfaceCard>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
