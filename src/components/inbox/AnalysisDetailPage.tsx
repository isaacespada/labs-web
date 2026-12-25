/**
 * @file AnalysisDetailPage.tsx
 * @module inbox
 * @tags @tag:ui:screen @tag:flow:url-analyzer @tag:data:url_analyses
 * @summary Ficha detallada de veredicto con evidencia citada, Abogado del Diablo y feedback opcional en 1 clic.
 */
'use client';

import {
  ArrowLeft,
  ClipboardMinus,
  ClipboardPlus,
  ExternalLink,
  Pencil,
  RefreshCw,
  ShieldAlert,
  ThumbsUp,
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { AnalysisCorrectionForm } from '@/components/inbox/AnalysisCorrectionForm';
import {
  AnalysisAlterEgoCard,
  AnalysisCriticCard,
  AnalysisEvidenceSections,
  AnalysisMatchedAssetsCard,
  AnalysisSummaryCard,
} from '@/components/inbox/AnalysisCriticCard';
import { GoldenEvalControl } from '@/components/inbox/GoldenEvalControl';
import { ExtractionQualityBadge, VerdictBadge } from '@/components/inbox/VerdictBadge';
import { ActionButton } from '@/components/ui/ActionButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import { brainApi } from '@/lib/brain/brain.client';
import type { UrlAnalysis, UrlVerdictCode } from '@/lib/brain/brain.schemas';

export function AnalysisDetailPage({ id }: { id: string }) {
  const [item, setItem] = useState<UrlAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [reanalyzing, setReanalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [showCorrectForm, setShowCorrectForm] = useState(false);
  const [correctedVerdict, setCorrectedVerdict] = useState<UrlVerdictCode>('DISCARD');
  const [correctedAssets, setCorrectedAssets] = useState<string[]>([]);
  const [availableAssets, setAvailableAssets] = useState<string[]>([]);
  const [correctionNote, setCorrectionNote] = useState('');
  const [alsoSaveEval, setAlsoSaveEval] = useState(true);
  const [evalIsActive, setEvalIsActive] = useState(true);
  const [backlogItemId, setBacklogItemId] = useState<string | null>(null);

  const isInFlight =
    item?.status === 'queued' || item?.status === 'extracting' || item?.status === 'analyzing';
  const wasInFlightRef = useRef(false);

  const loadItem = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      if (!silent) setError(null);
      try {
        const [data, assets] = await Promise.all([
          brainApi.getAnalysis(id),
          silent ? Promise.resolve(null) : brainApi.listAssets().catch(() => []),
        ]);
        setItem(data);
        setBacklogItemId(data.backlog_item_id ?? null);
        setEvalIsActive(data.eval_case_is_active !== false);
        if (data.verdict) setCorrectedVerdict(data.verdict);
        setCorrectedAssets(data.matched_asset_slugs);
        if (assets) {
          setAvailableAssets(assets.filter((a) => a.status !== 'archived').map((a) => a.slug));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error cargando análisis');
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [id],
  );

  useEffect(() => {
    void loadItem();
  }, [loadItem]);

  useEffect(() => {
    if (wasInFlightRef.current && !isInFlight && item) {
      setNotice(item.status === 'completed' ? 'Reanálisis completado con los datos actualizados.' : null);
    }
    wasInFlightRef.current = Boolean(isInFlight);
    if (!isInFlight) return;
    const timer = setInterval(() => void loadItem(true), 3500);
    return () => clearInterval(timer);
  }, [isInFlight, item, loadItem]);

  async function handleReanalyze() {
    setReanalyzing(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await brainApi.reanalyzeAnalysis(id);
      setItem((prev) => ({
        ...updated,
        backlog_item_id: prev?.backlog_item_id ?? updated.backlog_item_id,
        eval_case_is_active: prev?.eval_case_is_active ?? updated.eval_case_is_active,
      }));
      setNotice('Reanálisis encolado sobre la URL original. Actualizando en vivo automáticamente…');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo relanzar el análisis');
    } finally {
      setReanalyzing(false);
    }
  }

  async function handleApprove() {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await brainApi.submitAnalysisFeedback(id, { feedback: 'approved' });
      setItem(res.analysis);
      setNotice('Marcado como 👍 Acertado.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error guardando feedback');
    } finally {
      setBusy(false);
    }
  }

  function handleCorrectedVerdictChange(next: UrlVerdictCode) {
    setCorrectedVerdict(next);
    if (next === 'DISCARD' || next === 'NEW_PRODUCT_IDEA') {
      setCorrectedAssets([]);
    }
  }

  function handleToggleCorrectedAsset(slug: string) {
    setCorrectedAssets((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  }

  async function handleCorrect(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const cleanAssets =
        correctedVerdict === 'DISCARD' || correctedVerdict === 'NEW_PRODUCT_IDEA'
          ? []
          : correctedAssets;
      const res = await brainApi.submitAnalysisFeedback(id, {
        feedback: 'corrected',
        corrected_verdict: correctedVerdict,
        corrected_asset_slugs: cleanAssets,
        note: correctionNote.trim(),
        also_save_eval: !item?.promoted_to_eval_case_id && alsoSaveEval,
      });
      setItem(res.analysis);
      setCorrectedAssets(res.analysis.matched_asset_slugs);
      setShowCorrectForm(false);
      setCorrectionNote('');
      const parts: string[] = [];
      if (res.createdLessonId) parts.push('regla guardada en brain_lessons (Regla de Tres)');
      if (res.evalCaseId && !item?.promoted_to_eval_case_id) {
        setEvalIsActive(true);
        parts.push('añadido como ⭐ Golden Eval');
      }
      setNotice(
        parts.length > 0 ? `Criterio corregido: ${parts.join(' y ')}.` : 'Veredicto corregido.',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error guardando corrección');
    } finally {
      setBusy(false);
    }
  }

  function handleEvalStateChange(next: { evalCaseId: string | null; isActive: boolean }) {
    setItem((prev) =>
      prev
        ? { ...prev, promoted_to_eval_case_id: next.evalCaseId, eval_case_is_active: next.evalCaseId ? next.isActive : null }
        : prev,
    );
    setEvalIsActive(next.isActive);
  }

  async function handleToggleBacklog() {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (backlogItemId) {
        await brainApi.deleteBacklogItem(backlogItemId);
        setBacklogItemId(null);
        setNotice('Quitado de tu Backlog de Decisiones.');
      } else {
        const res = await brainApi.promoteAnalysisToBacklog(id);
        setBacklogItemId(res.item.id);
        setNotice(
          res.alreadyExisted
            ? 'Esta propuesta ya estaba en tu Backlog de Decisiones.'
            : 'Añadido a tu Backlog de Decisiones (arista creada en Memoria Viva).',
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'No se pudo actualizar el Backlog';
      if (backlogItemId && /no encontrado|not found/i.test(msg)) {
        setBacklogItemId(null);
        setNotice('Ese ítem ya había sido eliminado del Backlog; estado sincronizado.');
      } else {
        setError(msg);
      }
    } finally {
      setBusy(false);
    }
  }

  if (loading && !item) {
    return <div className="text-sm text-fg-muted">Cargando veredicto...</div>;
  }

  if (!item) {
    return (
      <SurfaceCard className="text-sm text-red-600 dark:text-red-400">
        {error ?? 'Análisis no encontrado.'}
      </SurfaceCard>
    );
  }

  const verdict = item.verdict_json;
  const critic = item.critic_json;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <Link
            href="/brain/inbox"
            className="mb-2 inline-flex items-center gap-1 text-xs text-fg-muted hover:text-fg"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver a Inbox URLs
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">{item.title || item.canonical_url}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {isInFlight && <StatusBadge tone="info">Estado: {item.status}</StatusBadge>}
            <VerdictBadge verdict={item.verdict} />
            {item.impact_score !== null && (
              <StatusBadge tone={item.impact_score >= 75 ? 'success' : 'info'}>
                Impacto {item.impact_score}/100
              </StatusBadge>
            )}
            {item.effort_level && <StatusBadge>Esfuerzo: {item.effort_level}</StatusBadge>}
            <ExtractionQualityBadge quality={item.extraction_quality} />
            <a
              href={item.canonical_url || item.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-xs text-fg-muted hover:underline"
            >
              Abrir enlace
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        <ActionButton
          variant="secondary"
          loading={reanalyzing || isInFlight}
          disabled={reanalyzing || isInFlight}
          onClick={() => void handleReanalyze()}
        >
          <RefreshCw className="h-4 w-4" />
          {isInFlight ? 'Reanalizando…' : 'Reanalizar'}
        </ActionButton>
      </div>

      {isInFlight && (
        <SurfaceCard className="border-sky-500/30 bg-sky-500/5 text-xs text-sky-700 dark:text-sky-300">
          Re-extrayendo contenido desde la URL original y recalculando el veredicto ({item.status})…
          Esta ficha se actualizará sola al terminar.
        </SurfaceCard>
      )}

      {item.status === 'failed' && item.error_message && (
        <SurfaceCard className="border-red-500/30 bg-red-500/5 font-mono text-xs text-red-600 dark:text-red-400">
          Error en último análisis: {item.error_message}
        </SurfaceCard>
      )}

      {error && (
        <SurfaceCard className="border-red-500/30 bg-red-500/5 text-sm text-red-600 dark:text-red-400">
          {error}
        </SurfaceCard>
      )}
      {notice && (
        <SurfaceCard className="border-emerald-500/30 bg-emerald-500/5 text-sm text-emerald-700 dark:text-emerald-400">
          {notice}
        </SurfaceCard>
      )}

      {item.extraction_quality !== 'full' && (
        <SurfaceCard className="border-amber-500/30 bg-amber-500/5 text-sm">
          <div className="flex items-center gap-2 font-medium text-amber-700 dark:text-amber-400">
            <ShieldAlert className="h-4 w-4" />
            Extracción {item.extraction_quality} ({item.extraction_method})
          </div>
          <p className="mt-1 text-xs text-fg-muted">
            No se pudo leer el contenido íntegro del enlace. Toma la puntuación con cautela.
          </p>
        </SurfaceCard>
      )}

      {verdict && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-2">
            <AnalysisSummaryCard verdict={verdict} />
            <AnalysisEvidenceSections
              facts={verdict.key_facts_from_source}
              nextSteps={verdict.next_steps}
            />
          </div>

          <div className="space-y-5">
            {critic && (
              <AnalysisCriticCard
                critic={critic}
                provider={item.critic_provider}
                model={item.critic_model}
              />
            )}

            {verdict.alter_ego && <AnalysisAlterEgoCard alterEgo={verdict.alter_ego} />}

            <AnalysisMatchedAssetsCard assets={verdict.matched_assets} />

            <SurfaceCard className="space-y-3">
              <h2 className="text-sm font-semibold">Feedback opcional (1 clic)</h2>
              <div className="flex flex-wrap gap-2">
                <ActionButton
                  variant={item.owner_feedback === 'approved' ? 'primary' : 'secondary'}
                  loading={busy}
                  disabled={busy || isInFlight}
                  onClick={() => void handleApprove()}
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                  Acertado
                </ActionButton>
                <ActionButton
                  variant={showCorrectForm ? 'primary' : 'secondary'}
                  disabled={busy || isInFlight}
                  onClick={() => {
                    if (!showCorrectForm && item) {
                      setCorrectedVerdict(item.verdict ?? 'DISCARD');
                      setCorrectedAssets(item.matched_asset_slugs);
                    }
                    setShowCorrectForm((v) => !v);
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Corregir criterio
                </ActionButton>
                <GoldenEvalControl
                  analysisId={id}
                  evalCaseId={item.promoted_to_eval_case_id}
                  isActive={evalIsActive}
                  disabled={busy || isInFlight}
                  onEvalStateChange={handleEvalStateChange}
                  onNotice={(msg) => {
                    setError(null);
                    setNotice(msg);
                  }}
                  onError={(msg) => {
                    setNotice(null);
                    setError(msg);
                  }}
                />
                <ActionButton
                  variant={backlogItemId ? 'secondary' : 'primary'}
                  loading={busy}
                  disabled={busy || isInFlight}
                  onClick={() => void handleToggleBacklog()}
                  className={
                    backlogItemId
                      ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 hover:bg-red-500/10 hover:text-red-600 dark:text-emerald-300 dark:hover:text-red-400'
                      : undefined
                  }
                >
                  {backlogItemId ? (
                    <>
                      <ClipboardMinus className="h-3.5 w-3.5" />
                      Quitar del Backlog
                    </>
                  ) : (
                    <>
                      <ClipboardPlus className="h-3.5 w-3.5" />
                      Pasar a Backlog
                    </>
                  )}
                </ActionButton>
                {backlogItemId && (
                  <Link
                    href="/brain/backlog"
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-400"
                  >
                    Ver en Backlog →
                  </Link>
                )}
              </div>

              {showCorrectForm && (
                <AnalysisCorrectionForm
                  correctedVerdict={correctedVerdict}
                  correctedAssets={correctedAssets}
                  availableAssets={availableAssets}
                  correctionNote={correctionNote}
                  alsoSaveEval={alsoSaveEval}
                  alreadyPromotedToEval={Boolean(item.promoted_to_eval_case_id)}
                  busy={busy}
                  onVerdictChange={handleCorrectedVerdictChange}
                  onToggleAsset={handleToggleCorrectedAsset}
                  onNoteChange={setCorrectionNote}
                  onAlsoSaveEvalChange={setAlsoSaveEval}
                  onSubmit={handleCorrect}
                />
              )}

              <div className="border-t border-border pt-2 font-mono text-[11px] text-fg-muted">
                Modelo: {item.llm_provider ?? '-'} / {item.llm_model ?? '-'} · Coste:{' '}
                {item.cost_usd.toFixed(6)} USD
              </div>
            </SurfaceCard>
          </div>
        </div>
      )}
    </div>
  );
}
