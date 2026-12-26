/**
 * @file PresalesStudioPage.tsx
 * @module presales
 * @tags @tag:ui:screen @tag:flow:presales-studio @tag:data:presales_proposals
 * @summary Estudio Owner de Pre-venta IA: genera estimaciones con rango privado y maquetas visuales sin funcionalidad.
 */
'use client';

import { Camera, Globe, RefreshCw } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import { brainApi } from '@/lib/brain/brain.client';
import type { ClientLead } from '@/lib/brain/brain.schemas';
import { livingBrainApi, type ProcessTierConfig } from '@/lib/brain/living-brain.client';
import {
  presalesApi,
  type PresalesAsyncTask,
  type PresalesCurrency,
  type PresalesProposal,
  type PresalesQualityTier,
} from '@/lib/brain/presales.client';
import { ActiveTaskBanner } from './ActiveTaskBanner';
import { PresalesInstagramForm, type InstagramFormSubmitPayload } from './PresalesInstagramForm';
import { PresalesLeadForm } from './PresalesLeadForm';
import { PresalesProposalEditor } from './PresalesProposalEditor';
import { PresalesProposalsList } from './PresalesProposalsList';
import { PresalesUrlForm } from './PresalesUrlForm';

export function PresalesStudioPage() {
  const searchParams = useSearchParams();
  const initialLeadId = searchParams.get('leadId') ?? '';

  const [leads, setLeads] = useState<ClientLead[]>([]);
  const [proposals, setProposals] = useState<PresalesProposal[]>([]);
  const [sourceMode, setSourceMode] = useState<'url' | 'instagram' | 'lead'>(
    initialLeadId ? 'lead' : 'url',
  );
  const [apifyConfigured, setApifyConfigured] = useState(false);
  const [selectedLeadId, setSelectedLeadId] = useState(initialLeadId);
  const [selectedProposalId, setSelectedProposalId] = useState<string | null>(null);

  const [websiteUrl, setWebsiteUrl] = useState('');
  const [urlOwnerNote, setUrlOwnerNote] = useState('');
  const [autoGenerateMockup, setAutoGenerateMockup] = useState(true);
  const [briefMd, setBriefMd] = useState('');
  const [currency, setCurrency] = useState<PresalesCurrency>('EUR');
  const [qualityTier, setQualityTier] = useState<PresalesQualityTier>('B');
  const [tierTouched, setTierTouched] = useState(false);
  const [processTiers, setProcessTiers] = useState<ProcessTierConfig[]>([]);
  const [confidentialMode, setConfidentialMode] = useState(false);

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [activeTask, setActiveTask] = useState<PresalesAsyncTask | null>(null);
  const [cancellingTask, setCancellingTask] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resumeRunningTask = useCallback(async (running: PresalesAsyncTask) => {
    setActiveTask(running);
    try {
      const finished = await presalesApi.waitForTaskStatus(running.taskId, (t) => setActiveTask(t));
      setActiveTask(null);
      if (finished.status === 'completed') {
        const [refLeads, refProps] = await Promise.all([
          brainApi.listPortalLeads(),
          presalesApi.listAdminProposals(),
        ]);
        setLeads(refLeads);
        setProposals(refProps);
        const resObj =
          finished.result && typeof finished.result === 'object'
            ? (finished.result as { lead?: { id?: string }; proposal?: { id?: string }; mockupWarning?: string })
            : null;
        if (resObj?.lead?.id) setSelectedLeadId(resObj.lead.id);
        if (resObj?.proposal?.id) setSelectedProposalId(resObj.proposal.id);
        setNotice(
          resObj?.mockupWarning
            ? `Proceso completado. Aviso maqueta: ${resObj.mockupWarning}`
            : 'Proceso en curso completado y recargado.',
        );
      } else if (finished.status === 'cancelled') {
        setNotice('Proceso detenido por el usuario.');
      } else if (finished.status === 'failed') {
        setError(finished.error || 'Error en el proceso en curso.');
      }
    } catch (err) {
      setActiveTask(null);
      setError(err instanceof Error ? err.message : 'Error siguiendo la tarea activa');
    }
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [fetchedLeads, fetchedProposals, runningTasks, fetchedTiers, caps] = await Promise.all([
        brainApi.listPortalLeads(),
        presalesApi.listAdminProposals(),
        presalesApi.listActiveTasks().catch(() => [] as PresalesAsyncTask[]),
        livingBrainApi.listProcessTiers().catch(() => [] as ProcessTierConfig[]),
        presalesApi.getCapabilities().catch(() => ({ apifyConfigured: false })),
      ]);
      setLeads(fetchedLeads);
      setProposals(fetchedProposals);
      setProcessTiers(fetchedTiers);
      setApifyConfigured(caps.apifyConfigured);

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
      if (runningTasks[0]) void resumeRunningTask(runningTasks[0]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cargando Pre-venta IA');
    } finally {
      setLoading(false);
    }
  }, [initialLeadId, resumeRunningTask]);

  useEffect(() => {
    if (tierTouched || processTiers.length === 0) return;
    const prefKey =
      (sourceMode === 'url' || sourceMode === 'instagram') && autoGenerateMockup
        ? 'presales.mockup'
        : 'presales.estimate';
    const matchedTier = processTiers.find((t) => t.process_key === prefKey)?.default_tier;
    if (matchedTier === 'C' || matchedTier === 'B' || matchedTier === 'A') setQualityTier(matchedTier);
  }, [autoGenerateMockup, processTiers, sourceMode, tierTouched]);

  async function handleCancelActiveTask() {
    if (!activeTask) return;
    setCancellingTask(true);
    try {
      await presalesApi.cancelTask(activeTask.taskId);
      setActiveTask(null);
      setNotice('Proceso detenido en el servidor (llamada IA abortada).');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo detener el proceso');
    } finally {
      setCancellingTask(false);
    }
  }

  useEffect(() => { void loadAll(); }, [loadAll]);

  function handleLeadChange(leadId: string) {
    setSelectedLeadId(leadId);
    setBriefMd(leads.find((l) => l.id === leadId)?.brief_md ?? '');
    setSelectedProposalId(proposals.find((p) => p.lead_id === leadId)?.id ?? null);
  }

  function handleSelectProposal(proposal: PresalesProposal) {
    setSelectedProposalId(proposal.id);
    setSelectedLeadId(proposal.lead_id);
    setBriefMd(leads.find((l) => l.id === proposal.lead_id)?.brief_md ?? '');
  }

  async function handleBriefFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 250_000) {
      setError('El archivo de documentación debe pesar menos de 250 KB (.md o .txt).');
      return;
    }
    setBriefMd((await file.text()).slice(0, 24000));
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
        quality_tier: qualityTier,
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

  function applyOutboundCreated(
    label: string,
    res: { lead: ClientLead; proposal: PresalesProposal; extractionQuality: string; mockupWarning?: string },
  ) {
    setLeads((prev) => [res.lead, ...prev]);
    setProposals((prev) => [res.proposal, ...prev]);
    setSelectedLeadId(res.lead.id);
    setSelectedProposalId(res.proposal.id);
    setNotice(
      res.mockupWarning
        ? `${label} (${res.extractionQuality}) y estimación creada. Aviso maqueta: ${res.mockupWarning}`
        : `${label} (${res.extractionQuality}), estimación y maqueta listos.`,
    );
  }

  async function handleGenerateFromUrl(e: FormEvent) {
    e.preventDefault();
    if (!websiteUrl.trim() || activeTask) return;
    setGenerating(true);
    setError(null);
    setNotice(null);
    try {
      const res = await presalesApi.generateFromUrl(
        { website_url: websiteUrl.trim(), owner_note: urlOwnerNote.trim(), budget_currency: currency, confidential_mode: false, auto_generate_mockup: autoGenerateMockup, quality_tier: qualityTier },
        (task) => setActiveTask(task.status === 'running' ? task : null),
      );
      applyOutboundCreated('Web analizada', res);
      setWebsiteUrl('');
      setUrlOwnerNote('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo analizar la URL');
    } finally {
      setGenerating(false);
      setActiveTask(null);
    }
  }

  async function handleGenerateFromInstagram(payload: InstagramFormSubmitPayload): Promise<boolean> {
    if (activeTask) return false;
    setGenerating(true);
    setError(null);
    setNotice(null);
    try {
      const res = await presalesApi.generateFromInstagram(
        { ...payload, budget_currency: currency, confidential_mode: false, auto_generate_mockup: autoGenerateMockup, quality_tier: qualityTier },
        (task) => setActiveTask(task.status === 'running' ? task : null),
      );
      applyOutboundCreated('Instagram analizado (con borrador DM)', res);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo analizar el perfil de Instagram');
      return false;
    } finally {
      setGenerating(false);
      setActiveTask(null);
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

      {activeTask && (
        <ActiveTaskBanner
          task={activeTask}
          cancelling={cancellingTask}
          onCancel={() => void handleCancelActiveTask()}
        />
      )}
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
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-bg p-1">
              <button
                type="button"
                onClick={() => setSourceMode('url')}
                className={`inline-flex items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium transition ${
                  sourceMode === 'url'
                    ? 'bg-accent text-accent-fg'
                    : 'text-fg-muted hover:text-fg'
                }`}
              >
                <Globe className="h-3.5 w-3.5" />
                Web
              </button>
              <button
                type="button"
                onClick={() => setSourceMode('instagram')}
                className={`inline-flex items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium transition ${
                  sourceMode === 'instagram'
                    ? 'bg-accent text-accent-fg'
                    : 'text-fg-muted hover:text-fg'
                }`}
              >
                <Camera className="h-3.5 w-3.5" />
                Instagram
              </button>
              <button
                type="button"
                onClick={() => setSourceMode('lead')}
                className={`rounded-md px-2 py-1.5 text-xs font-medium transition ${
                  sourceMode === 'lead'
                    ? 'bg-accent text-accent-fg'
                    : 'text-fg-muted hover:text-fg'
                }`}
              >
                Solicitud
              </button>
            </div>

            {sourceMode === 'url' ? (
              <PresalesUrlForm
                websiteUrl={websiteUrl}
                urlOwnerNote={urlOwnerNote}
                currency={currency}
                qualityTier={qualityTier}
                autoGenerateMockup={autoGenerateMockup}
                generating={generating}
                activeTask={activeTask}
                onWebsiteUrlChange={setWebsiteUrl}
                onOwnerNoteChange={setUrlOwnerNote}
                onCurrencyChange={setCurrency}
                onQualityTierChange={(t) => {
                  setTierTouched(true);
                  setQualityTier(t);
                }}
                onAutoGenerateMockupChange={setAutoGenerateMockup}
                onSubmit={(e) => void handleGenerateFromUrl(e)}
              />
            ) : sourceMode === 'instagram' ? (
              <PresalesInstagramForm
                apifyConfigured={apifyConfigured}
                currency={currency}
                qualityTier={qualityTier}
                autoGenerateMockup={autoGenerateMockup}
                generating={generating}
                activeTask={activeTask}
                onCurrencyChange={setCurrency}
                onQualityTierChange={(t) => {
                  setTierTouched(true);
                  setQualityTier(t);
                }}
                onAutoGenerateMockupChange={setAutoGenerateMockup}
                onSubmitPayload={handleGenerateFromInstagram}
                onError={setError}
              />
            ) : (
              <PresalesLeadForm
                leads={leads}
                selectedLeadId={selectedLeadId}
                briefMd={briefMd}
                currency={currency}
                confidentialMode={confidentialMode}
                qualityTier={qualityTier}
                generating={generating}
                onLeadChange={handleLeadChange}
                onBriefChange={setBriefMd}
                onBriefFileUpload={(e) => void handleBriefFileUpload(e)}
                onCurrencyChange={setCurrency}
                onConfidentialModeChange={setConfidentialMode}
                onQualityTierChange={(t) => {
                  setTierTouched(true);
                  setQualityTier(t);
                }}
                onSubmit={(e) => void handleGenerateEstimation(e)}
              />
            )}
          </SurfaceCard>

          <PresalesProposalsList
            proposals={proposals}
            selectedProposalId={selectedProposalId}
            leadMap={leadMap}
            onSelect={handleSelectProposal}
          />
        </aside>

        {/* Columna derecha: editor + vista previa de maqueta */}
        <section className="lg:col-span-8">
          {selectedProposal ? (
            <PresalesProposalEditor
              proposal={selectedProposal}
              activeTask={activeTask}
              onActiveTaskChange={setActiveTask}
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
