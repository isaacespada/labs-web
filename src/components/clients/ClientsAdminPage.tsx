/**
 * @file ClientsAdminPage.tsx
 * @module clients
 * @tags @tag:ui:screen @tag:flow:client-admin @tag:data:client_leads
 * @summary Gestor Owner de solicitudes comerciales y fichas de clientes contratados (sin duplicar Venom HQ).
 */
'use client';

import { CheckCircle2, ExternalLink, FileText, Plus, RefreshCw, Rocket, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import { brainApi } from '@/lib/brain/brain.client';
import type {
  AdminClientProject,
  ClientLead,
  ClientLeadStatus,
} from '@/lib/brain/brain.schemas';
import { ClientProjectAdminCard } from './ClientProjectAdminCard';

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export function ClientsAdminPage() {
  const [tab, setTab] = useState<'leads' | 'projects'>('leads');
  const [leads, setLeads] = useState<ClientLead[]>([]);
  const [projects, setProjects] = useState<AdminClientProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [convertingLeadId, setConvertingLeadId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [projName, setProjName] = useState('');
  const [projSlug, setProjSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [projCompany, setProjCompany] = useState('');
  const [controlPanelUrl, setControlPanelUrl] = useState('');

  const loadAll = useCallback(async (msg?: string) => {
    setLoading(true);
    setError(null);
    if (msg) setNotice(msg);
    try {
      const [fetchedLeads, fetchedProjects] = await Promise.all([
        brainApi.listPortalLeads(),
        brainApi.listAdminClientProjects(),
      ]);
      setLeads(fetchedLeads);
      setProjects(fetchedProjects);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cargando clientes y solicitudes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function handleCreateProject(e: FormEvent) {
    e.preventDefault();
    if (!projName.trim() || !projSlug.trim()) return;
    setCreating(true);
    setError(null);
    try {
      await brainApi.createAdminClientProject({
        name: projName.trim(),
        slug: projSlug.trim(),
        client_company: projCompany.trim(),
        control_panel_url: controlPanelUrl.trim() || null,
        status: 'active',
      });
      setProjName('');
      setProjSlug('');
      setSlugTouched(false);
      setProjCompany('');
      setControlPanelUrl('');
      await loadAll('Ficha de cliente contratado creada.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear la ficha');
    } finally {
      setCreating(false);
    }
  }

  async function handleLeadStatus(id: string, status: ClientLeadStatus) {
    setError(null);
    try {
      const updated = await brainApi.updatePortalLead(id, { status });
      setLeads((prev) => prev.map((l) => (l.id === id ? updated : l)));
      setNotice('Estado de la solicitud actualizado.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error actualizando solicitud');
    }
  }

  async function handleConvertLead(id: string) {
    setConvertingLeadId(id);
    setError(null);
    try {
      const res = await brainApi.convertLeadToClient(id);
      await loadAll(
        res.alreadyConverted
          ? `Esta solicitud ya estaba activada como cliente (${res.project.name}).`
          : `Cliente "${res.project.name}" activado en onboarding y vinculado automáticamente en /portal.`,
      );
      setTab('projects');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo activar como cliente');
    } finally {
      setConvertingLeadId(null);
    }
  }

  const pendingLeadsCount = leads.filter((l) => l.status === 'pending').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Clientes y Solicitudes</h1>
          <p className="mt-1 text-sm text-fg-muted">
            Solo relación comercial: aprueba solicitudes entrantes y enlaza cada cliente contratado
            con su instancia aislada de Venom HQ (PRD y cambios viven en Venom, no aquí).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/portal"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-surface-muted"
          >
            Ver /portal
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <ActionButton variant="secondary" loading={loading} onClick={() => void loadAll()}>
            <RefreshCw className="h-4 w-4" />
            Actualizar
          </ActionButton>
        </div>
      </div>

      <div className="flex gap-2 border-b border-border pb-2">
        <button
          type="button"
          onClick={() => setTab('leads')}
          className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
            tab === 'leads'
              ? 'bg-accent text-accent-fg'
              : 'text-fg-muted hover:bg-surface-muted hover:text-fg'
          }`}
        >
          Solicitudes ({leads.length}
          {pendingLeadsCount > 0 ? ` · ${pendingLeadsCount} nuevas` : ''})
        </button>
        <button
          type="button"
          onClick={() => setTab('projects')}
          className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
            tab === 'projects'
              ? 'bg-accent text-accent-fg'
              : 'text-fg-muted hover:bg-surface-muted hover:text-fg'
          }`}
        >
          Clientes Contratados ({projects.length})
        </button>
      </div>

      {error && (
        <SurfaceCard className="border-red-500/30 bg-red-500/5 py-3 text-xs text-red-600 dark:text-red-400">
          {error}
        </SurfaceCard>
      )}
      {notice && (
        <SurfaceCard className="border-emerald-500/30 bg-emerald-500/5 py-3 text-xs text-emerald-700 dark:text-emerald-400">
          {notice}
        </SurfaceCard>
      )}

      {tab === 'projects' ? (
        <div className="space-y-5">
          <SurfaceCard className="space-y-3">
            <h2 className="text-sm font-semibold">Registrar cliente / servicio contratado</h2>
            <form
              onSubmit={(e) => void handleCreateProject(e)}
              className="grid gap-3 md:grid-cols-12"
            >
              <input
                type="text"
                required
                placeholder="Nombre (ej. Gordite)"
                value={projName}
                onChange={(e) => {
                  setProjName(e.target.value);
                  if (!slugTouched) setProjSlug(toSlug(e.target.value));
                }}
                className="rounded-lg border border-border bg-bg px-3 py-2 text-sm md:col-span-3"
              />
              <input
                type="text"
                required
                placeholder="slug (ej. gordite)"
                value={projSlug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setProjSlug(toSlug(e.target.value));
                }}
                className="rounded-lg border border-border bg-bg px-3 py-2 font-mono text-sm md:col-span-2"
              />
              <input
                type="text"
                placeholder="Empresa cliente"
                value={projCompany}
                onChange={(e) => setProjCompany(e.target.value)}
                className="rounded-lg border border-border bg-bg px-3 py-2 text-sm md:col-span-2"
              />
              <input
                type="url"
                placeholder="URL Panel Venom HQ (opcional)"
                value={controlPanelUrl}
                onChange={(e) => setControlPanelUrl(e.target.value)}
                className="rounded-lg border border-border bg-bg px-3 py-2 text-sm md:col-span-3"
              />
              <div className="md:col-span-2">
                <ActionButton type="submit" loading={creating} className="w-full">
                  <Plus className="h-4 w-4" />
                  Registrar
                </ActionButton>
              </div>
            </form>
          </SurfaceCard>

          {projects.length === 0 ? (
            <SurfaceCard className="py-10 text-center text-sm text-fg-muted">
              Aún no hay clientes registrados. Crea una tarjeta comercial arriba para enlazar su
              acceso a su instancia de Venom HQ.
            </SurfaceCard>
          ) : (
            <div className="space-y-4">
              {projects.map((p) => (
                <ClientProjectAdminCard key={p.id} project={p} onChanged={loadAll} />
              ))}
            </div>
          )}
        </div>
      ) : leads.length === 0 ? (
        <SurfaceCard className="py-10 text-center text-sm text-fg-muted">
          Sin solicitudes comerciales todavía. Prueba el formulario público en{' '}
          <strong className="text-fg">/</strong>.
        </SurfaceCard>
      ) : (
        <div className="space-y-3">
          {leads.map((lead) => (
            <SurfaceCard key={lead.id} className="space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{lead.full_name}</span>
                    <span className="font-mono text-xs text-fg-muted">{lead.email}</span>
                    {lead.company_or_project && <StatusBadge>{lead.company_or_project}</StatusBadge>}
                    {lead.tech_stack && <StatusBadge tone="info">{lead.tech_stack}</StatusBadge>}
                    {lead.brief_md && (
                      <StatusBadge tone="success">
                        <FileText className="h-3 w-3" />
                        Con brief
                      </StatusBadge>
                    )}
                  </div>
                  <p className="mt-2 whitespace-pre-line text-sm text-fg-muted">{lead.message}</p>
                  <div className="mt-1 font-mono text-[11px] text-fg-muted">
                    Recibida: {new Date(lead.created_at).toLocaleString('es-ES')}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/brain/presales?leadId=${lead.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-accent/50 bg-accent/10 px-3 py-1.5 text-xs font-medium text-fg transition hover:bg-accent/20"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-accent" />
                    Pre-venta IA
                  </Link>

                  <select
                    value={lead.status}
                    onChange={(e) =>
                      void handleLeadStatus(lead.id, e.target.value as ClientLeadStatus)
                    }
                    className="rounded-lg border border-border bg-bg px-3 py-1.5 text-xs font-medium"
                  >
                    <option value="pending">Pendiente</option>
                    <option value="contacted">En conversación</option>
                    <option value="approved">Aprobado</option>
                    <option value="rejected">Rechazado</option>
                  </select>

                  {lead.converted_project_id ? (
                    <StatusBadge tone="success">
                      <CheckCircle2 className="h-3 w-3" />
                      Cliente activado
                    </StatusBadge>
                  ) : (
                    <ActionButton
                      loading={convertingLeadId === lead.id}
                      onClick={() => void handleConvertLead(lead.id)}
                    >
                      <Rocket className="h-3.5 w-3.5" />
                      Activar como Cliente
                    </ActionButton>
                  )}
                </div>
              </div>
            </SurfaceCard>
          ))}
        </div>
      )}
    </div>
  );
}
