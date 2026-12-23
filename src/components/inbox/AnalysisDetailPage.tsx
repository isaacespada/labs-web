/**
 * @file AnalysisDetailPage.tsx
 * @module inbox
 * @tags @tag:ui:screen @tag:flow:url-analyzer @tag:data:url_analyses
 * @summary Ficha detallada de veredicto con evidencia citada, Abogado del Diablo y feedback opcional en 1 clic.
 */
'use client';

import {
  ArrowLeft,
  CheckCircle2,
  ClipboardMinus,
  ClipboardPlus,
  ExternalLink,
  Pencil,
  ShieldAlert,
  Star,
  ThumbsUp,
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ExtractionQualityBadge, VerdictBadge } from '@/components/inbox/VerdictBadge';
import { ActionButton } from '@/components/ui/ActionButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import { brainApi } from '@/lib/brain/brain.client';
import type { UrlAnalysis, UrlVerdictCode } from '@/lib/brain/brain.schemas';
import { evalsApi } from '@/lib/brain/evals.client';

export function AnalysisDetailPage({ id }: { id: string }) {
  const [item, setItem] = useState<UrlAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [showCorrectForm, setShowCorrectForm] = useState(false);
  const [correctedVerdict, setCorrectedVerdict] = useState<UrlVerdictCode>('DISCARD');
  const [correctionNote, setCorrectionNote] = useState('');
  const [alsoSaveEval, setAlsoSaveEval] = useState(true);
  const [backlogItemId, setBacklogItemId] = useState<string | null>(null);

  const loadItem = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await brainApi.getAnalysis(id);
      setItem(data);
      setBacklogItemId(data.backlog_item_id ?? null);
      if (data.verdict) setCorrectedVerdict(data.verdict);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cargando análisis');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadItem();
  }, [loadItem]);

  async function handleApprove() {
    setBusy(true);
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

  async function handleCorrect(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      const res = await brainApi.submitAnalysisFeedback(id, {
        feedback: 'corrected',
        corrected_verdict: correctedVerdict,
        note: correctionNote.trim(),
        also_save_eval: !item?.promoted_to_eval_case_id && alsoSaveEval,
      });
      setItem(res.analysis);
      setShowCorrectForm(false);
      setCorrectionNote('');
      const parts: string[] = [];
      if (res.createdLessonId) parts.push('regla guardada en brain_lessons (Regla de Tres)');
      if (res.evalCaseId && !item?.promoted_to_eval_case_id) {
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

  async function handleToggleEval() {
    if (!item) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (item.promoted_to_eval_case_id) {
        await evalsApi.deleteCase(item.promoted_to_eval_case_id);
        setItem({ ...item, promoted_to_eval_case_id: null });
        setNotice('Quitado de ⭐ Golden Evals.');
      } else {
        const res = await brainApi.promoteAnalysisToEval(id, {});
        setItem({ ...res.analysis, backlog_item_id: backlogItemId });
        setNotice('Marcado como ⭐ Golden Eval en brain_eval_cases.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error actualizando Golden Eval');
    } finally {
      setBusy(false);
    }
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
      setError(err instanceof Error ? err.message : 'No se pudo actualizar el Backlog');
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
      <div>
        <Link
          href="/brain/inbox"
          className="mb-2 inline-flex items-center gap-1 text-xs text-fg-muted hover:text-fg"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver a Inbox URLs
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight">{item.title || item.canonical_url}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <VerdictBadge verdict={item.verdict} />
          {item.impact_score !== null && (
            <StatusBadge tone={item.impact_score >= 75 ? 'success' : 'info'}>
              Impacto {item.impact_score}/100
            </StatusBadge>
          )}
          {item.effort_level && <StatusBadge>Esfuerzo: {item.effort_level}</StatusBadge>}
          <ExtractionQualityBadge quality={item.extraction_quality} />
          <a
            href={item.canonical_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-mono text-xs text-fg-muted hover:underline"
          >
            Abrir enlace
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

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
            <SurfaceCard className="space-y-3">
              <h2 className="text-base font-semibold">Resumen ejecutivo</h2>
              <p className="text-sm leading-relaxed text-fg">{verdict.executive_summary}</p>
              <div className="grid gap-4 pt-2 sm:grid-cols-2">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                    Por qué importa
                  </h3>
                  <p className="mt-1 text-sm text-fg-muted">{verdict.why_it_matters}</p>
                </div>
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                    Riesgos o ruido
                  </h3>
                  <p className="mt-1 text-sm text-fg-muted">{verdict.risks_or_noise}</p>
                </div>
              </div>
            </SurfaceCard>

            <SurfaceCard className="space-y-3">
              <h2 className="text-base font-semibold">Evidencia citada de la fuente</h2>
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-fg-muted">
                {verdict.key_facts_from_source.map((fact, idx) => (
                  <li key={idx}>{fact}</li>
                ))}
              </ul>
            </SurfaceCard>

            {verdict.next_steps.length > 0 && (
              <SurfaceCard className="space-y-3">
                <h2 className="text-base font-semibold">Siguientes pasos sugeridos</h2>
                <ul className="space-y-2 text-sm">
                  {verdict.next_steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </SurfaceCard>
            )}
          </div>

          <div className="space-y-5">
            {critic && (
              <SurfaceCard className="border-amber-500/30 bg-amber-500/5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold">😈 Abogado del Diablo</h2>
                  <StatusBadge tone={critic.agrees_with_verdict ? 'info' : 'warning'}>
                    Ajustado: {critic.adjusted_impact_score}/100
                  </StatusBadge>
                </div>
                <p className="text-xs leading-relaxed text-fg">{critic.challenge_summary}</p>
                {critic.hidden_costs_or_risks.length > 0 && (
                  <div>
                    <div className="text-[11px] font-semibold uppercase text-fg-muted">
                      Costes / riesgos ocultos
                    </div>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-fg-muted">
                      {critic.hidden_costs_or_risks.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {critic.hype_warnings.length > 0 && (
                  <div>
                    <div className="text-[11px] font-semibold uppercase text-fg-muted">
                      Alertas de humo
                    </div>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-fg-muted">
                      {critic.hype_warnings.map((w, i) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="font-mono text-[10px] text-fg-muted">
                  Critic: {item.critic_provider} / {item.critic_model}
                </div>
              </SurfaceCard>
            )}

            <SurfaceCard className="space-y-3">
              <h2 className="text-sm font-semibold">Activos impactados</h2>
              {verdict.matched_assets.length === 0 ? (
                <p className="text-xs text-fg-muted">Sin encaje directo con activos actuales.</p>
              ) : (
                <div className="space-y-2">
                  {verdict.matched_assets.map((m) => (
                    <div key={m.slug} className="rounded-lg border border-border bg-bg p-2.5 text-xs">
                      <div className="font-mono font-semibold text-fg">{m.slug}</div>
                      <p className="mt-1 text-fg-muted">{m.reason}</p>
                    </div>
                  ))}
                </div>
              )}
            </SurfaceCard>

            <SurfaceCard className="space-y-3">
              <h2 className="text-sm font-semibold">Feedback opcional (1 clic)</h2>
              <div className="flex flex-wrap gap-2">
                <ActionButton
                  variant={item.owner_feedback === 'approved' ? 'primary' : 'secondary'}
                  loading={busy}
                  onClick={() => void handleApprove()}
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                  Acertado
                </ActionButton>
                <ActionButton
                  variant={showCorrectForm ? 'primary' : 'secondary'}
                  onClick={() => setShowCorrectForm((v) => !v)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Corregir criterio
                </ActionButton>
                <ActionButton
                  variant="secondary"
                  loading={busy}
                  onClick={() => void handleToggleEval()}
                  className={
                    item.promoted_to_eval_case_id
                      ? 'border-amber-500/50 bg-amber-500/15 text-amber-700 hover:bg-amber-500/25 dark:text-amber-300'
                      : undefined
                  }
                  title={
                    item.promoted_to_eval_case_id
                      ? 'Marcado en Golden Evals — pulsa para quitarlo'
                      : 'Guardar como Golden Eval'
                  }
                >
                  <Star
                    className={`h-3.5 w-3.5 ${
                      item.promoted_to_eval_case_id ? 'fill-amber-400 text-amber-400' : ''
                    }`}
                  />
                  {item.promoted_to_eval_case_id ? 'Quitar Golden Eval' : 'Golden Eval'}
                </ActionButton>
                <ActionButton
                  variant={backlogItemId ? 'secondary' : 'primary'}
                  loading={busy}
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
                <form onSubmit={handleCorrect} className="space-y-2.5 border-t border-border pt-3">
                  <select
                    value={correctedVerdict}
                    onChange={(e) => setCorrectedVerdict(e.target.value as UrlVerdictCode)}
                    className="w-full rounded-lg border border-border bg-bg px-2.5 py-2 text-xs"
                  >
                    <option value="NEW_SKILL_VENOM">NEW_SKILL_VENOM</option>
                    <option value="IMPROVE_EXISTING">IMPROVE_EXISTING</option>
                    <option value="NEW_PRODUCT_IDEA">NEW_PRODUCT_IDEA</option>
                    <option value="WATCHLIST">WATCHLIST</option>
                    <option value="DISCARD">DISCARD</option>
                  </select>
                  <textarea
                    required
                    rows={3}
                    value={correctionNote}
                    onChange={(e) => setCorrectionNote(e.target.value)}
                    placeholder="¿Qué criterio debe aprender el cerebro para futuros enlaces?"
                    className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-xs outline-none focus:border-accent"
                  />
                  {!item.promoted_to_eval_case_id && (
                    <label className="flex cursor-pointer items-center gap-2 text-xs text-fg-muted">
                      <input
                        type="checkbox"
                        checked={alsoSaveEval}
                        onChange={(e) => setAlsoSaveEval(e.target.checked)}
                        className="rounded border-border"
                      />
                      Guardar también como ⭐ Golden Eval (caso trampa para exámenes)
                    </label>
                  )}
                  <ActionButton type="submit" loading={busy} className="w-full">
                    Guardar corrección en brain_lessons
                  </ActionButton>
                </form>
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
