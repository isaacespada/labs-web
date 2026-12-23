/**
 * @file GoldenEvalCaseCard.tsx
 * @module inbox
 * @tags @tag:ui:card @tag:flow:golden-evals @tag:data:brain_eval_cases
 * @summary Tarjeta individual de un caso Golden Eval con edición rápida de veredicto esperado, archivado y aviso de vigencia.
 */
'use client';

import { Archive, Clock, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { VerdictBadge } from '@/components/inbox/VerdictBadge';
import { ActionButton } from '@/components/ui/ActionButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import type { UrlVerdictCode } from '@/lib/brain/brain.schemas';
import type { EvalCase } from '@/lib/brain/evals.client';

const VERDICT_OPTIONS: UrlVerdictCode[] = [
  'NEW_SKILL_VENOM',
  'IMPROVE_EXISTING',
  'NEW_PRODUCT_IDEA',
  'WATCHLIST',
  'DISCARD',
];

function getCaseExpectedVerdict(item: EvalCase): UrlVerdictCode {
  const v = item.expected_verdict?.verdict;
  return typeof v === 'string' && VERDICT_OPTIONS.includes(v as UrlVerdictCode)
    ? (v as UrlVerdictCode)
    : 'WATCHLIST';
}

function getCaseExpectedAssets(item: EvalCase): string[] {
  const raw = item.expected_verdict?.matched_asset_slugs;
  return Array.isArray(raw) ? raw.filter((s): s is string => typeof s === 'string') : [];
}

interface GoldenEvalCaseCardProps {
  item: EvalCase;
  busy: boolean;
  onSaveEdit: (id: string, expectedVerdict: UrlVerdictCode, notes: string) => Promise<boolean>;
  onToggleActive: (item: EvalCase) => Promise<void>;
  onDelete: (item: EvalCase) => Promise<void>;
}

export function GoldenEvalCaseCard({
  item,
  busy,
  onSaveEdit,
  onToggleActive,
  onDelete,
}: GoldenEvalCaseCardProps) {
  const expected = getCaseExpectedVerdict(item);
  const assets = getCaseExpectedAssets(item);
  const [editing, setEditing] = useState(false);
  const [editVerdict, setEditVerdict] = useState<UrlVerdictCode>(expected);
  const [editNotes, setEditNotes] = useState(item.notes);

  async function handleSave() {
    const ok = await onSaveEdit(item.id, editVerdict, editNotes);
    if (ok) setEditing(false);
  }

  return (
    <SurfaceCard className="space-y-2.5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <VerdictBadge verdict={expected} />
            {assets.map((slug) => (
              <StatusBadge key={slug} tone="neutral">
                {slug}
              </StatusBadge>
            ))}
            {!item.is_active && <StatusBadge tone="neutral">Archivado</StatusBadge>}
            {item.is_active && item.is_stale && (
              <StatusBadge tone="warning">
                <Clock className="mr-1 inline h-3 w-3" />
                &gt;90 días · revisar vigencia
              </StatusBadge>
            )}
            {item.latest_run && (
              <StatusBadge tone={item.latest_run.passed ? 'success' : 'danger'}>
                Último: {item.latest_run.passed ? '✓' : '✗'}{' '}
                {Math.round(item.latest_run.score * 100)}% ({item.latest_run.model})
              </StatusBadge>
            )}
          </div>
          <div className="text-sm font-medium">{item.name}</div>
          {item.notes && <p className="text-xs text-fg-muted">{item.notes}</p>}
          {item.latest_run && !item.latest_run.passed && item.latest_run.model_reason && (
            <p className="rounded bg-red-500/5 px-2.5 py-1.5 text-xs text-fg-muted">
              <strong className="text-fg">
                Último motivo ({item.latest_run.actual_verdict ?? 'ERROR'}):
              </strong>{' '}
              {item.latest_run.model_reason}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <ActionButton
            variant="secondary"
            disabled={busy}
            onClick={() => {
              if (!editing) {
                setEditVerdict(expected);
                setEditNotes(item.notes);
              }
              setEditing((v) => !v);
            }}
            title="Editar veredicto esperado"
          >
            <Pencil className="h-3.5 w-3.5" />
          </ActionButton>
          <ActionButton
            variant="secondary"
            loading={busy}
            onClick={() => void onToggleActive(item)}
            title={item.is_active ? 'Archivar caso' : 'Reactivar caso'}
          >
            {item.is_active ? <Archive className="h-3.5 w-3.5" /> : <RotateCcw className="h-3.5 w-3.5" />}
          </ActionButton>
          <ActionButton
            variant="ghost"
            disabled={busy}
            onClick={() => void onDelete(item)}
            title="Eliminar caso"
          >
            <Trash2 className="h-3.5 w-3.5 text-red-500" />
          </ActionButton>
        </div>
      </div>

      {editing && (
        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-2.5">
          <select
            value={editVerdict}
            onChange={(e) => setEditVerdict(e.target.value as UrlVerdictCode)}
            className="rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs"
          >
            {VERDICT_OPTIONS.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={editNotes}
            onChange={(e) => setEditNotes(e.target.value)}
            placeholder="Nota de criterio o motivo del ajuste"
            className="min-w-[200px] flex-1 rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs"
          />
          <ActionButton loading={busy} onClick={() => void handleSave()}>
            Guardar
          </ActionButton>
        </div>
      )}
    </SurfaceCard>
  );
}
