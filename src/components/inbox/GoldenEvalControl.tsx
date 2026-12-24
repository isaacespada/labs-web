/**
 * @file GoldenEvalControl.tsx
 * @module inbox
 * @tags @tag:ui:component @tag:flow:golden-evals @tag:data:brain_eval_cases
 * @summary Control de 3 estados y 4 acciones para Golden Eval en la ficha de análisis (no marcado, marcado activo, marcado deprecado).
 */
'use client';

import { Archive, RotateCcw, Star, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { brainApi } from '@/lib/brain/brain.client';
import { evalsApi } from '@/lib/brain/evals.client';

interface GoldenEvalControlProps {
  analysisId: string;
  evalCaseId: string | null;
  isActive: boolean;
  disabled: boolean;
  onEvalStateChange: (next: { evalCaseId: string | null; isActive: boolean }) => void;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

export function GoldenEvalControl({
  analysisId,
  evalCaseId,
  isActive,
  disabled,
  onEvalStateChange,
  onNotice,
  onError,
}: GoldenEvalControlProps) {
  const [busy, setBusy] = useState(false);
  const isLocked = busy || disabled;

  async function handleMark() {
    setBusy(true);
    try {
      const res = await brainApi.promoteAnalysisToEval(analysisId, {});
      onEvalStateChange({ evalCaseId: res.evalCaseId, isActive: true });
      onNotice('Marcado como ⭐ Golden Eval en brain_eval_cases.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error guardando Golden Eval');
    } finally {
      setBusy(false);
    }
  }

  async function handleSetDeprecated(deprecated: boolean) {
    if (!evalCaseId) return;
    setBusy(true);
    try {
      await evalsApi.updateCase(evalCaseId, { is_active: !deprecated });
      onEvalStateChange({ evalCaseId, isActive: !deprecated });
      onNotice(
        deprecated
          ? 'Golden Eval marcada como deprecada (conserva historial, pero deja de entrar en exámenes).'
          : 'Golden Eval reactivada para futuros exámenes.',
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error actualizando estado del Golden Eval';
      if (/no encontrado|not found/i.test(msg)) {
        onEvalStateChange({ evalCaseId: null, isActive: true });
        onNotice('Ese Golden Eval ya había sido eliminado; estado sincronizado.');
      } else {
        onError(msg);
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!evalCaseId) return;
    if (!window.confirm('¿Eliminar definitivamente este Golden Eval y su historial de ejecuciones?')) {
      return;
    }
    setBusy(true);
    try {
      await evalsApi.deleteCase(evalCaseId);
      onEvalStateChange({ evalCaseId: null, isActive: true });
      onNotice('Golden Eval eliminada por completo.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error eliminando Golden Eval';
      if (/no encontrado|not found/i.test(msg)) {
        onEvalStateChange({ evalCaseId: null, isActive: true });
        onNotice('Ese Golden Eval ya había sido eliminado; estado sincronizado.');
      } else {
        onError(msg);
      }
    } finally {
      setBusy(false);
    }
  }

  // Estado 1: No marcado -> acción: Marcar como Golden Eval
  if (!evalCaseId) {
    return (
      <ActionButton variant="secondary" loading={busy} disabled={disabled} onClick={() => void handleMark()}>
        <Star className="h-3.5 w-3.5" />
        Golden Eval
      </ActionButton>
    );
  }

  // Estado 2: Marcado y activo -> acciones: Deprecar o Eliminar
  if (isActive) {
    return (
      <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-amber-500/50 bg-amber-500/15 p-1 text-xs">
        <span className="inline-flex items-center gap-1.5 px-2 py-1 font-medium text-amber-700 dark:text-amber-300">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          En Golden Evals
        </span>
        <button
          type="button"
          disabled={isLocked}
          onClick={() => void handleSetDeprecated(true)}
          title="Deprecar (archivar sin perder historial de ejecuciones)"
          className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2 py-1 font-medium text-fg-muted transition hover:bg-surface-muted hover:text-fg disabled:opacity-50"
        >
          <Archive className="h-3 w-3" />
          Deprecar
        </button>
        <button
          type="button"
          disabled={isLocked}
          onClick={() => void handleDelete()}
          title="Eliminar Golden Eval por completo"
          className="inline-flex items-center gap-1 rounded-md border border-transparent px-1.5 py-1 text-fg-muted transition hover:bg-red-500/15 hover:text-red-600 disabled:opacity-50 dark:hover:text-red-400"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  // Estado 3: Marcado y deprecado -> acciones: Reactivar (des-deprecar) o Eliminar
  return (
    <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-border bg-surface-muted/70 p-1 text-xs">
      <span className="inline-flex items-center gap-1.5 px-2 py-1 font-medium text-fg-muted line-through decoration-fg-muted/60">
        <Star className="h-3.5 w-3.5 fill-fg-muted/40 text-fg-muted" />
        Golden Eval (deprecada)
      </span>
      <button
        type="button"
        disabled={isLocked}
        onClick={() => void handleSetDeprecated(false)}
        title="Reactivar (des-deprecar) este Golden Eval"
        className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2 py-1 font-medium text-fg transition hover:bg-amber-500/15 hover:text-amber-700 disabled:opacity-50 dark:hover:text-amber-300"
      >
        <RotateCcw className="h-3 w-3" />
        Reactivar
      </button>
      <button
        type="button"
        disabled={isLocked}
        onClick={() => void handleDelete()}
        title="Eliminar Golden Eval por completo"
        className="inline-flex items-center gap-1 rounded-md border border-transparent px-1.5 py-1 text-fg-muted transition hover:bg-red-500/15 hover:text-red-600 disabled:opacity-50 dark:hover:text-red-400"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
