/**
 * @file BacklogItemCard.tsx
 * @module backlog
 * @tags @tag:ui:card @tag:flow:backlog @tag:data:brain_backlog
 * @summary Tarjeta interactiva de propuesta del Backlog con transiciones, descarte con lección opcional y Comanda Venom.
 */
'use client';

import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  GitPullRequest,
  Play,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import { brainApi } from '@/lib/brain/brain.client';
import type { BacklogItem, BacklogItemStatus } from '@/lib/brain/brain.schemas';
import { BacklogKindBadge, BacklogStatusBadge } from './BacklogBadges';

interface BacklogItemCardProps {
  item: BacklogItem;
  assetName: string | null;
  onUpdated: (item: BacklogItem, notice?: string) => void;
  onDeleted: (id: string) => void;
}

export function BacklogItemCard({
  item,
  assetName,
  onUpdated,
  onDeleted,
}: BacklogItemCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [showDismiss, setShowDismiss] = useState(false);
  const [dismissNote, setDismissNote] = useState(item.owner_notes);
  const [saveAsLesson, setSaveAsLesson] = useState(false);

  const [specDraft, setSpecDraft] = useState(item.venom_spec_md);
  const [prUrlDraft, setPrUrlDraft] = useState(item.pr_url ?? '');
  const [priorityDraft, setPriorityDraft] = useState(String(item.priority_score));

  const [busy, setBusy] = useState(false);
  const [generatingSpec, setGeneratingSpec] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function transition(status: BacklogItemStatus, extra?: { owner_notes?: string; save_as_lesson?: boolean }) {
    setBusy(true);
    setError(null);
    try {
      const res = await brainApi.updateBacklogItem(item.id, { status, ...extra });
      setShowDismiss(false);
      setSaveAsLesson(false);
      onUpdated(
        res.item,
        res.createdLessonId
          ? 'Descartada y regla guardada en Memoria Viva (brain_lessons).'
          : undefined,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error actualizando estado');
    } finally {
      setBusy(false);
    }
  }

  async function handleGenerateSpec() {
    setGeneratingSpec(true);
    setError(null);
    try {
      const updated = await brainApi.generateBacklogVenomSpec(item.id);
      setSpecDraft(updated.venom_spec_md);
      setExpanded(true);
      onUpdated(updated, 'Comanda Venom generada a 0 €.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo generar la comanda');
    } finally {
      setGeneratingSpec(false);
    }
  }

  async function handleSaveDetails() {
    setBusy(true);
    setError(null);
    try {
      const parsedPriority = Math.min(
        100,
        Math.max(0, Number.parseInt(priorityDraft, 10) || item.priority_score),
      );
      const res = await brainApi.updateBacklogItem(item.id, {
        priority_score: parsedPriority,
        venom_spec_md: specDraft,
        pr_url: prUrlDraft.trim() || null,
      });
      onUpdated(res.item, 'Detalles guardados.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error guardando cambios');
    } finally {
      setBusy(false);
    }
  }

  async function handleCopySpec() {
    if (!specDraft.trim()) return;
    await navigator.clipboard.writeText(specDraft);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleDelete() {
    setBusy(true);
    setError(null);
    try {
      await brainApi.deleteBacklogItem(item.id);
      onDeleted(item.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error eliminando tarea');
    } finally {
      setBusy(false);
    }
  }

  return (
    <SurfaceCard className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <BacklogStatusBadge status={item.status} />
            <BacklogKindBadge kind={item.kind} />
            <StatusBadge tone={item.priority_score >= 80 ? 'danger' : 'info'}>
              Prioridad {item.priority_score}/100
            </StatusBadge>
            <StatusBadge>Esfuerzo: {item.effort_level}</StatusBadge>
            {assetName && <StatusBadge tone="info">{assetName}</StatusBadge>}
          </div>

          <h3 className="text-base font-semibold leading-snug">{item.title}</h3>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-fg-muted">
            <span>Creada: {new Date(item.created_at).toLocaleDateString('es-ES')}</span>
            {item.source_analysis_id && (
              <Link
                href={`/brain/inbox/${item.source_analysis_id}`}
                className="text-fg underline underline-offset-2"
              >
                Ver análisis Inbox →
              </Link>
            )}
            {item.source_url && (
              <a
                href={item.source_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-fg"
              >
                Fuente <ExternalLink className="h-3 w-3" />
              </a>
            )}
            {item.pr_url && (
              <a
                href={item.pr_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400"
              >
                <GitPullRequest className="h-3 w-3" /> Ver PR
              </a>
            )}
          </div>

          {item.summary_md && (
            <p className="whitespace-pre-line text-sm text-fg-muted">{item.summary_md}</p>
          )}
          {item.owner_notes && (
            <p className="text-xs text-fg">
              <span className="font-semibold">Nota:</span> {item.owner_notes}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {item.status === 'proposed' && (
            <ActionButton loading={busy} onClick={() => void transition('approved')}>
              <CheckCircle2 className="h-3.5 w-3.5" />
              Aprobar
            </ActionButton>
          )}
          {item.status === 'approved' && (
            <ActionButton loading={busy} onClick={() => void transition('in_progress')}>
              <Play className="h-3.5 w-3.5" />
              En curso
            </ActionButton>
          )}
          {item.status === 'in_progress' && (
            <ActionButton loading={busy} onClick={() => void transition('pr_ready')}>
              <GitPullRequest className="h-3.5 w-3.5" />
              PR listo
            </ActionButton>
          )}
          {(item.status === 'approved' || item.status === 'in_progress' || item.status === 'pr_ready') && (
            <ActionButton
              variant="secondary"
              loading={busy}
              onClick={() => void transition('done')}
            >
              <Check className="h-3.5 w-3.5" />
              Hecha
            </ActionButton>
          )}
          {item.status !== 'dismissed' && item.status !== 'done' && (
            <ActionButton
              variant="ghost"
              loading={busy}
              onClick={() => setShowDismiss((v) => !v)}
            >
              <XCircle className="h-3.5 w-3.5" />
              Descartar
            </ActionButton>
          )}
          {item.status === 'dismissed' && (
            <ActionButton
              variant="secondary"
              loading={busy}
              onClick={() => void transition('proposed')}
            >
              Reabrir
            </ActionButton>
          )}
          <ActionButton
            variant="secondary"
            loading={generatingSpec}
            onClick={() => void handleGenerateSpec()}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {specDraft ? 'Regenerar Comanda' : 'Generar Comanda (0 €)'}
          </ActionButton>
          <ActionButton variant="ghost" onClick={() => setExpanded((v) => !v)}>
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            Comanda
          </ActionButton>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {showDismiss && (
        <div className="space-y-2.5 rounded-lg border border-border bg-surface-muted/40 p-3">
          <textarea
            rows={2}
            placeholder="Motivo opcional (ej. ahora no es prioridad, o criterio permanente)..."
            value={dismissNote}
            onChange={(e) => setDismissNote(e.target.value)}
            className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-xs"
          />
          <label className="flex items-center gap-2 text-xs text-fg-muted">
            <input
              type="checkbox"
              checked={saveAsLesson}
              onChange={(e) => setSaveAsLesson(e.target.checked)}
              className="rounded border-border"
            />
            Guardar motivo como regla permanente en Memoria Viva (<code className="font-mono">brain_lessons</code>)
          </label>
          <div className="flex gap-2">
            <ActionButton
              variant="danger"
              loading={busy}
              onClick={() =>
                void transition('dismissed', {
                  owner_notes: dismissNote.trim(),
                  save_as_lesson: saveAsLesson,
                })
              }
            >
              Confirmar descarte
            </ActionButton>
            <ActionButton variant="ghost" onClick={() => setShowDismiss(false)}>
              Cancelar
            </ActionButton>
          </div>
        </div>
      )}

      {expanded && (
        <div className="space-y-3 border-t border-border pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
              Comanda Técnica para Venom (Markdown)
            </span>
            <div className="flex items-center gap-2">
              {specDraft && (
                <ActionButton variant="secondary" onClick={() => void handleCopySpec()}>
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copiada' : 'Copiar Comanda'}
                </ActionButton>
              )}
              <ActionButton variant="danger" loading={busy} onClick={() => void handleDelete()}>
                <Trash2 className="h-3.5 w-3.5" />
                Eliminar
              </ActionButton>
            </div>
          </div>

          <textarea
            rows={9}
            value={specDraft}
            onChange={(e) => setSpecDraft(e.target.value)}
            placeholder="Pulsa 'Generar Comanda (0 €)' o escribe aquí la especificación para Venom..."
            className="w-full rounded-lg border border-border bg-bg p-3 font-mono text-xs leading-relaxed"
          />

          <div className="grid gap-3 sm:grid-cols-12">
            <input
              type="text"
              inputMode="numeric"
              value={priorityDraft}
              onChange={(e) => setPriorityDraft(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="Prioridad"
              className="rounded-lg border border-border bg-bg px-3 py-2 text-xs sm:col-span-2"
            />
            <input
              type="url"
              value={prUrlDraft}
              onChange={(e) => setPrUrlDraft(e.target.value)}
              placeholder="URL del Pull Request (https://github.com/.../pull/...)"
              className="rounded-lg border border-border bg-bg px-3 py-2 text-xs sm:col-span-7"
            />
            <div className="sm:col-span-3">
              <ActionButton
                variant="primary"
                loading={busy}
                className="w-full"
                onClick={() => void handleSaveDetails()}
              >
                Guardar cambios
              </ActionButton>
            </div>
          </div>
        </div>
      )}
    </SurfaceCard>
  );
}
