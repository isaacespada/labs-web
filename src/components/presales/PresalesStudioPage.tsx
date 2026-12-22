/**
 * @file PresalesStudioPage.tsx
 * @module presales
 * @tags @tag:ui:screen @tag:flow:presales-studio @tag:data:presales_proposals
 * @summary Estudio Owner de Pre-venta IA: genera estimaciones con rango privado y maquetas visuales sin funcionalidad.
 */
'use client';

import { Globe, RefreshCw, ShieldAlert, Sparkles, Upload } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import { brainApi } from '@/lib/brain/brain.client';
import type { ClientLead } from '@/lib/brain/brain.schemas';
import {
  presalesApi,
  type PresalesCurrency,
  type PresalesProposal,
} from '@/lib/brain/presales.client';
import { PresalesProposalEditor } from './PresalesProposalEditor';

export function PresalesStudioPage() {
  const searchParams = useSearchParams();
  const initialLeadId = searchParams.get('leadId') ?? '';

  const [leads, setLeads] = useState<ClientLead[]>([]);
  const [proposals, setProposals] = useState<PresalesProposal[]>([]);
  const [sourceMode, setSourceMode] = useState<'url' | 'lead'>(initialLeadId ? 'lead' : 'url');
  const [selectedLeadId, setSelectedLeadId] = useState(initialLeadId);
  const [selectedProposalId, setSelectedProposalId] = useState<string | null>(null);

  const [websiteUrl, setWebsiteUrl] = useState('');
  const [urlOwnerNote, setUrlOwnerNote] = useState('');
  const [autoGenerateMockup, setAutoGenerateMockup] = useState(true);
  const [briefMd, setBriefMd] = useState('');
  const [currency, setCurrency] = useState<PresalesCurrency>('EUR');
  const [confidentialMode, setConfidentialMode] = useState(false);

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [progressStage, setProgressStage] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [fetchedLeads, fetchedProposals] = await Promise.all([
        brainApi.listPortalLeads(),
        presalesApi.listAdminProposals(),
      ]);
      setLeads(fetchedLeads);
      setProposals(fetchedProposals);

      const targetLeadId =
        initialLeadId && fetchedLeads.some((l) => l.id === initialLeadId)
          ? initialLeadId
          : (fetchedLeads[0]?.id ?? '');

      setSelectedLeadId((prev) => prev || targetLeadId);
      const matchedLead = fetchedLeads.find((l) => l.id === targetLeadId);
      if (matchedLead?.brief_md) {
        setBriefMd((prev) => prev || matchedLead.brief_md);
      }

      const firstForLead = fetchedProposals.find((p) => p.lead_id === targetLeadId);
      setSelectedProposalId(firstForLead?.id ?? (initialLeadId ? null : (fetchedProposals[0]?.id ?? null)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cargando Pre-venta IA');
    } finally {
      setLoading(false);
    }
  }, [initialLeadId]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  function handleLeadChange(leadId: string) {
    setSelectedLeadId(leadId);
    const lead = leads.find((l) => l.id === leadId);
    setBriefMd(lead?.brief_md ?? '');
    const matchingProposal = proposals.find((p) => p.lead_id === leadId);
    setSelectedProposalId(matchingProposal?.id ?? null);
  }

  function handleSelectProposal(proposal: PresalesProposal) {
    setSelectedProposalId(proposal.id);
    setSelectedLeadId(proposal.lead_id);
    const lead = leads.find((l) => l.id === proposal.lead_id);
    setBriefMd(lead?.brief_md ?? '');
  }

  async function handleBriefFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 250_000) {
      setError('El archivo de documentación debe pesar menos de 250 KB (.md o .txt).');
      return;
    }
    const text = await file.text();
    setBriefMd(text.slice(0, 24000));
    setError(null);
  }

  async function handleGenerateEstimation(e: FormEvent) {
    e.preventDefault();
    if (!selectedLeadId) return;
    setGenerating(true);
    setError(null);
    setNotice(null);
    try {
      const created = await presalesApi.generateEstimation({
        lead_id: selectedLeadId,
        source_brief_md: briefMd,
        budget_currency: currency,
        confidential_mode: confidentialMode,
      });
      setProposals((prev) => [created, ...prev]);
      setSelectedProposalId(created.id);
      setNotice(
        'Estimación generada en borrador privado (rango económico oculto al cliente por defecto).',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo generar la estimación');
    } finally {
      setGenerating(false);
    }
  }

  async function handleGenerateFromUrl(e: FormEvent) {
    e.preventDefault();
    if (!websiteUrl.trim()) return;
    setGenerating(true);
    setProgressStage('Iniciando auditoría web...');
    setError(null);
    setNotice(null);
    try {
      const res = await presalesApi.generateFromUrl(
        {
          website_url: websiteUrl.trim(),
          owner_note: urlOwnerNote.trim(),
          budget_currency: currency,
          confidential_mode: confidentialMode,
          auto_generate_mockup: autoGenerateMockup,
        },
        (stage) => setProgressStage(stage),
      );
      setLeads((prev) => [res.lead, ...prev]);
      setProposals((prev) => [res.proposal, ...prev]);
      setSelectedLeadId(res.lead.id);
      setSelectedProposalId(res.proposal.id);
      setWebsiteUrl('');
      setUrlOwnerNote('');
      setNotice(
        res.mockupWarning
          ? `Web analizada (${res.extractionQuality}) y estimación creada. Aviso maqueta: ${res.mockupWarning}`
          : `Web analizada (${res.extractionQuality}), estimación y prototipo interactivo listos.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo analizar la URL');
    } finally {
      setGenerating(false);
      setProgressStage(null);
    }
  }

  const selectedProposal = proposals.find((p) => p.id === selectedProposalId) ?? null;
  const leadMap = new Map(leads.map((l) => [l.id, l]));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Pre-venta IA</h1>
          <p className="mt-1 text-sm text-fg-muted">
            Genera estimaciones con rango económico privado (editable) y maquetas visuales sin
            funcionalidad antes de cerrar contrato. Solo tú decides cuándo publicarlas en `/portal`.
          </p>
        </div>
        <ActionButton variant="secondary" loading={loading} onClick={() => void loadAll()}>
          <RefreshCw className="h-4 w-4" />
          Actualizar
        </ActionButton>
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

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Columna izquierda: generador + listado de propuestas */}
        <aside className="space-y-4 lg:col-span-4">
          <SurfaceCard className="space-y-3">
            <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-bg p-1">
              <button
                type="button"
                onClick={() => setSourceMode('url')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                  sourceMode === 'url'
                    ? 'bg-accent text-accent-fg'
                    : 'text-fg-muted hover:text-fg'
                }`}
              >
                <Globe className="h-3.5 w-3.5" />
                Desde URL
              </button>
              <button
                type="button"
                onClick={() => setSourceMode('lead')}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                  sourceMode === 'lead'
                    ? 'bg-accent text-accent-fg'
                    : 'text-fg-muted hover:text-fg'
                }`}
              >
                Desde solicitud
              </button>
            </div>

            {sourceMode === 'url' ? (
              <form onSubmit={(e) => void handleGenerateFromUrl(e)} className="space-y-3">
                <p className="text-[11px] leading-relaxed text-fg-muted">
                  Pega la web actual de cualquier negocio (ej. una cerería, clínica o tienda) para
                  auditarla y generar una propuesta de rediseño + maqueta mejorada con su marca real.
                </p>
                <div>
                  <label className="mb-1 block text-xs font-medium text-fg-muted">
                    URL de la web actual *
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://negocioejemplo.es"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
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
                    onChange={(e) => setUrlOwnerNote(e.target.value)}
                    className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-[11px] text-fg-muted">Divisa rango</label>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value as PresalesCurrency)}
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
                      onChange={(e) => setAutoGenerateMockup(e.target.checked)}
                      className="h-3.5 w-3.5 rounded accent-accent"
                    />
                    <span>Crear maqueta ya</span>
                  </label>
                </div>
                <ActionButton type="submit" loading={generating} className="w-full">
                  <Sparkles className="h-4 w-4" />
                  {generating ? (progressStage || 'Analizando y diseñando...') : 'Auditar web y crear maqueta'}
                </ActionButton>
              </form>
            ) : leads.length === 0 ? (
              <p className="text-xs text-fg-muted">
                No hay solicitudes comerciales todavía. Cuando llegue una solicitud en `/`, podrás
                generar aquí su propuesta.
              </p>
            ) : (
              <form onSubmit={(e) => void handleGenerateEstimation(e)} className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-fg-muted">
                    Solicitud de cliente
                  </label>
                  <select
                    value={selectedLeadId}
                    onChange={(e) => handleLeadChange(e.target.value)}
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
                    <label className="text-xs font-medium text-fg-muted">
                      Brief / documentación
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-accent hover:underline">
                      <Upload className="h-3 w-3" />
                      Subir .md/.txt
                      <input
                        type="file"
                        accept=".md,.txt,text/markdown,text/plain"
                        onChange={(e) => void handleBriefFileUpload(e)}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <textarea
                    rows={5}
                    placeholder="Pega aquí la documentación del cliente (si ya la adjuntó en su solicitud aparece cargada)..."
                    value={briefMd}
                    onChange={(e) => setBriefMd(e.target.value)}
                    className="w-full rounded-lg border border-border bg-bg px-3 py-2 font-mono text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-[11px] text-fg-muted">Divisa rango</label>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value as PresalesCurrency)}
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
                      onChange={(e) => setConfidentialMode(e.target.checked)}
                      className="h-3.5 w-3.5 rounded accent-accent"
                    />
                    <span className="inline-flex items-center gap-1">
                      <ShieldAlert className="h-3 w-3" />
                      NDA (zero-retention)
                    </span>
                  </label>
                </div>

                <ActionButton type="submit" loading={generating} className="w-full">
                  <Sparkles className="h-4 w-4" />
                  {generating ? 'Estimando...' : 'Generar Estimación IA'}
                </ActionButton>
              </form>
            )}
          </SurfaceCard>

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
                      onClick={() => handleSelectProposal(p)}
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
        </aside>

        {/* Columna derecha: editor + vista previa de maqueta */}
        <section className="lg:col-span-8">
          {selectedProposal ? (
            <PresalesProposalEditor
              proposal={selectedProposal}
              leadLabel={
                leadMap.get(selectedProposal.lead_id)
                  ? `${leadMap.get(selectedProposal.lead_id)!.full_name} (${leadMap.get(selectedProposal.lead_id)!.email})`
                  : selectedProposal.lead_id
              }
              onUpdated={(updated, msg) => {
                setProposals((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
                setNotice(msg);
                setError(null);
              }}
              onDeleted={(id) => {
                setProposals((prev) => prev.filter((p) => p.id !== id));
                setSelectedProposalId(null);
                setNotice('Propuesta eliminada.');
              }}
              onError={setError}
            />
          ) : (
            <SurfaceCard className="py-16 text-center text-sm text-fg-muted">
              Selecciona una solicitud a la izquierda y pulsa{' '}
              <strong className="text-fg">Generar Estimación IA</strong> para crear un borrador de
              alcance, rango privado y maqueta visual.
            </SurfaceCard>
          )}
        </section>
      </div>
    </div>
  );
}
