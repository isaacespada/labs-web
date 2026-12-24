/**
 * @file AnalysisCorrectionForm.tsx
 * @module inbox
 * @tags @tag:ui:component @tag:flow:url-analyzer @tag:data:url_analyses
 * @summary Formulario de corrección de veredicto y activos impactados en /brain/inbox/[id] (sincroniza brain_lessons y Golden Eval).
 */
'use client';

import type { FormEvent } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import type { UrlVerdictCode } from '@/lib/brain/brain.schemas';

const ASSET_AGNOSTIC_VERDICTS = new Set<UrlVerdictCode>(['DISCARD', 'NEW_PRODUCT_IDEA']);

interface AnalysisCorrectionFormProps {
  correctedVerdict: UrlVerdictCode;
  correctedAssets: string[];
  availableAssets: string[];
  correctionNote: string;
  alsoSaveEval: boolean;
  alreadyPromotedToEval: boolean;
  busy: boolean;
  onVerdictChange: (verdict: UrlVerdictCode) => void;
  onToggleAsset: (slug: string) => void;
  onNoteChange: (note: string) => void;
  onAlsoSaveEvalChange: (checked: boolean) => void;
  onSubmit: (event: FormEvent) => void;
}

export function AnalysisCorrectionForm({
  correctedVerdict,
  correctedAssets,
  availableAssets,
  correctionNote,
  alsoSaveEval,
  alreadyPromotedToEval,
  busy,
  onVerdictChange,
  onToggleAsset,
  onNoteChange,
  onAlsoSaveEvalChange,
  onSubmit,
}: AnalysisCorrectionFormProps) {
  const isAssetAgnostic = ASSET_AGNOSTIC_VERDICTS.has(correctedVerdict);
  const selectableAssets = Array.from(new Set([...availableAssets, ...correctedAssets]));

  return (
    <form onSubmit={onSubmit} className="space-y-2.5 border-t border-border pt-3">
      <select
        value={correctedVerdict}
        onChange={(e) => onVerdictChange(e.target.value as UrlVerdictCode)}
        className="w-full rounded-lg border border-border bg-bg px-2.5 py-2 text-xs"
      >
        <option value="NEW_SKILL_VENOM">NEW_SKILL_VENOM</option>
        <option value="IMPROVE_EXISTING">IMPROVE_EXISTING</option>
        <option value="NEW_PRODUCT_IDEA">NEW_PRODUCT_IDEA</option>
        <option value="WATCHLIST">WATCHLIST</option>
        <option value="DISCARD">DISCARD</option>
      </select>

      <div className="space-y-1">
        <div className="text-[11px] font-medium text-fg-muted">Activos impactados esperados</div>
        {isAssetAgnostic ? (
          <p className="text-[11px] italic text-fg-muted">
            Sin activos requeridos para {correctedVerdict} (se limpiarán automáticamente).
          </p>
        ) : selectableAssets.length === 0 ? (
          <p className="text-[11px] italic text-fg-muted">Sin activos disponibles.</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {selectableAssets.map((slug) => {
              const selected = correctedAssets.includes(slug);
              return (
                <button
                  key={slug}
                  type="button"
                  onClick={() => onToggleAsset(slug)}
                  className={`rounded-md border px-2 py-1 font-mono text-[11px] transition ${
                    selected
                      ? 'border-accent bg-accent/15 text-fg'
                      : 'border-border bg-bg text-fg-muted hover:text-fg'
                  }`}
                >
                  {selected ? '✓ ' : '+ '}
                  {slug}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <textarea
        required
        rows={3}
        value={correctionNote}
        onChange={(e) => onNoteChange(e.target.value)}
        placeholder="¿Qué criterio debe aprender el cerebro para futuros enlaces?"
        className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-xs outline-none focus:border-accent"
      />

      {!alreadyPromotedToEval && (
        <label className="flex cursor-pointer items-center gap-2 text-xs text-fg-muted">
          <input
            type="checkbox"
            checked={alsoSaveEval}
            onChange={(e) => onAlsoSaveEvalChange(e.target.checked)}
            className="rounded border-border"
          />
          Guardar también como ⭐ Golden Eval (caso trampa para exámenes)
        </label>
      )}

      <ActionButton type="submit" loading={busy} className="w-full">
        Guardar corrección en brain_lessons
      </ActionButton>
    </form>
  );
}
