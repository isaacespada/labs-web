/**
 * @file LivingBrainPanel.tsx
 * @module assistant
 * @tags @tag:ui:panel @tag:flow:living-brain
 * @summary Panel de control de Capa 6: Aprobaciones Interrupt-and-Resume, Working Memory editable y Memoria Episódica 0 €.
 */
'use client';

import { Brain, Check, Clock, Save, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import {
  livingBrainApi,
  type EpisodicMemoryItem,
  type PendingAction,
  type WorkingMemorySection,
} from '@/lib/brain/living-brain.client';

interface LivingBrainPanelProps {
  activeConversationId: string | null;
  refreshSignal: number;
  onActionExecuted: (summaryMd: string) => void;
}

export function LivingBrainPanel({
  activeConversationId,
  refreshSignal,
  onActionExecuted,
}: LivingBrainPanelProps) {
  const [tab, setTab] = useState<'approvals' | 'memory' | 'episodic'>('approvals');
  const [pending, setPending] = useState<PendingAction[]>([]);
  const [sections, setSections] = useState<WorkingMemorySection[]>([]);
  const [episodic, setEpisodic] = useState<EpisodicMemoryItem[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reflecting, setReflecting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    try {
      const [p, w, e] = await Promise.all([
        livingBrainApi.listPendingActions('pending'),
        livingBrainApi.listWorkingMemory(),
        livingBrainApi.listEpisodicMemory(),
      ]);
      setPending(p);
      setSections(w);
      setEpisodic(e);
      setDrafts(Object.fromEntries(w.map((s) => [s.section_key, s.content_md])));
    } catch {
      // Si aún no se ejecutó el SQL incremental en Supabase, evita romper el chat principal
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll, refreshSignal]);

  async function handleApprove(id: string) {
    setBusyId(id);
    setError(null);
    setNotice(null);
    try {
      const res = await livingBrainApi.approveAction(id);
      setNotice(res.summaryMd);
      onActionExecuted(res.summaryMd);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error ejecutando la acción');
    } finally {
      setBusyId(null);
    }
  }

  async function handleReject(id: string) {
    setBusyId(id);
    setError(null);
    try {
      const res = await livingBrainApi.rejectAction(id);
      setNotice(res.summaryMd);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cancelando la acción');
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveSection(sec: WorkingMemorySection) {
    setBusyId(sec.section_key);
    setError(null);
    try {
      await livingBrainApi.saveWorkingMemory(sec.section_key, {
        title: sec.title,
        content_md: drafts[sec.section_key] ?? sec.content_md,
        is_permanent: sec.is_permanent,
      });
      setNotice(`Working Memory actualizada (${sec.title}).`);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar la sección');
    } finally {
      setBusyId(null);
    }
  }

  async function handleReflectNow() {
    if (!activeConversationId) return;
    setReflecting(true);
    setError(null);
    try {
      const res = await livingBrainApi.triggerReflect(activeConversationId);
      setNotice(
        `Reflexión 0 € completada: ${res.observationsSaved} recuerdos guardados${res.lessonSaved ? ' + 1 lección nueva' : ''}.`,
      );
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo ejecutar la reflexión');
    } finally {
      setReflecting(false);
    }
  }

  return (
    <SurfaceCard className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Brain className="h-4 w-4 text-accent" />
          <h2 className="text-sm font-semibold">Cerebro Vivo · Capa 6</h2>
          {pending.length > 0 && (
            <StatusBadge tone="warning">{pending.length} pendiente(s)</StatusBadge>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['approvals', `Aprobaciones (${pending.length})`],
              ['memory', `Working Memory (${sections.length})`],
              ['episodic', `Memoria Episódica (${episodic.length})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                tab === key
                  ? 'bg-accent text-accent-fg'
                  : 'border border-border bg-bg text-fg-muted hover:text-fg'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500">
          {error}
        </div>
      )}
      {notice && (
        <div className="whitespace-pre-wrap rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-600 dark:text-emerald-400">
          {notice}
        </div>
      )}

      {tab === 'approvals' && (
        <div className="space-y-2">
          {pending.length === 0 ? (
            <p className="text-xs text-fg-muted">
              No hay acciones externas ni de pago esperando aprobación. Las lecturas e introspección
              corren automáticamente a 0 €.
            </p>
          ) : (
            pending.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/35 bg-amber-500/5 p-3"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-amber-500" />
                    <span className="font-mono text-[11px] text-fg-muted">{item.tool_name}</span>
                    <StatusBadge tone={item.risk_level === 'high' ? 'danger' : 'warning'}>
                      riesgo {item.risk_level}
                    </StatusBadge>
                    {item.estimated_cost_usd > 0 && (
                      <span className="font-mono text-[11px] text-amber-600 dark:text-amber-400">
                        ≈ ${item.estimated_cost_usd.toFixed(2)} USD
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-medium text-fg">{item.summary_es}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <ActionButton
                    type="button"
                    loading={busyId === item.id}
                    onClick={() => void handleApprove(item.id)}
                  >
                    <Check className="h-3.5 w-3.5" />
                    Aprobar y ejecutar
                  </ActionButton>
                  <ActionButton
                    type="button"
                    variant="secondary"
                    disabled={busyId === item.id}
                    onClick={() => void handleReject(item.id)}
                  >
                    <X className="h-3.5 w-3.5" />
                    Cancelar
                  </ActionButton>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'memory' && (
        <div className="grid gap-3 md:grid-cols-2">
          {sections.map((sec) => (
            <div key={sec.section_key} className="space-y-1.5 rounded-lg border border-border bg-bg p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-semibold">{sec.title}</div>
                <span className="font-mono text-[10px] text-fg-muted">
                  {sec.is_permanent ? 'permanente' : '30d'} · {sec.updated_by}
                </span>
              </div>
              <textarea
                rows={3}
                value={drafts[sec.section_key] ?? ''}
                onChange={(e) =>
                  setDrafts((prev) => ({ ...prev, [sec.section_key]: e.target.value }))
                }
                className="w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs leading-relaxed"
              />
              <div className="flex justify-end">
                <ActionButton
                  type="button"
                  variant="secondary"
                  loading={busyId === sec.section_key}
                  onClick={() => void handleSaveSection(sec)}
                >
                  <Save className="h-3 w-3" />
                  Guardar
                </ActionButton>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'episodic' && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-fg-muted">
              Observaciones, decisiones y preferencias extraídas a 0 € con búsqueda semántica (`pgvector`).
            </p>
            <ActionButton
              type="button"
              variant="secondary"
              loading={reflecting}
              disabled={!activeConversationId}
              onClick={() => void handleReflectNow()}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Reflexionar conversación (0 €)
            </ActionButton>
          </div>
          {episodic.length === 0 ? (
            <p className="text-xs text-fg-muted">
              Aún no hay recuerdos episódicos consolidados. Se generan automáticamente cada 4 turnos
              o al pulsar Reflexionar.
            </p>
          ) : (
            <div className="space-y-1.5">
              {episodic.slice(0, 10).map((item) => (
                <div key={item.id} className="rounded-lg border border-border bg-bg p-2.5 text-xs">
                  <div className="mb-1 flex flex-wrap items-center gap-1.5 text-[10px] text-fg-muted">
                    <StatusBadge tone={item.importance === 'critical' || item.importance === 'high' ? 'info' : 'neutral'}>
                      {item.kind}
                    </StatusBadge>
                    <span>{new Date(item.created_at).toLocaleDateString('es-ES')}</span>
                    {item.expires_at ? (
                      <span className="inline-flex items-center gap-0.5">
                        <Clock className="h-3 w-3" /> caduca{' '}
                        {new Date(item.expires_at).toLocaleDateString('es-ES')}
                      </span>
                    ) : (
                      <span>permanente</span>
                    )}
                  </div>
                  <p className="leading-relaxed text-fg">{item.summary_md}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </SurfaceCard>
  );
}
