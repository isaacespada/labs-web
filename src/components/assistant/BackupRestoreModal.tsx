/**
 * @file BackupRestoreModal.tsx
 * @module assistant
 * @tags @tag:ui:modal @tag:flow:living-brain
 * @summary Modal seguro de 2 pasos (verificación SHA-256 + simulación dry_run -> confirmación explícita) para restaurar un backup JSON de la Memoria Viva.
 */
'use client';

import { AlertTriangle, CheckCircle2, Upload, X } from 'lucide-react';
import { useState } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { livingBrainApi, type BackupRestoreResult } from '@/lib/brain/living-brain.client';

interface BackupRestoreModalProps {
  open: boolean;
  onClose: () => void;
  onRestored: (summary: string) => void;
}

export function BackupRestoreModal({ open, onClose, onRestored }: BackupRestoreModalProps) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsedSnapshot, setParsedSnapshot] = useState<unknown>(null);
  const [preview, setPreview] = useState<BackupRestoreResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  function resetAndClose() {
    if (busy) return;
    setFileName(null);
    setParsedSnapshot(null);
    setPreview(null);
    setError(null);
    onClose();
  }

  async function handleFileSelect(file: File | null) {
    if (!file) return;
    setError(null);
    setPreview(null);
    setFileName(file.name);
    setBusy(true);
    try {
      const text = await file.text();
      const json: unknown = JSON.parse(text);
      const dryRes = await livingBrainApi.restoreBackup(json, { dryRun: true });
      setParsedSnapshot(json);
      setPreview(dryRes);
    } catch (err) {
      setParsedSnapshot(null);
      setError(
        err instanceof Error
          ? err.message
          : 'Archivo JSON inválido o con checksum SHA-256 incorrecto.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleConfirmRestore() {
    if (!parsedSnapshot) return;
    setBusy(true);
    setError(null);
    try {
      const res = await livingBrainApi.restoreBackup(parsedSnapshot, {
        dryRun: false,
        reembedEpisodic: true,
      });
      const totalRows = Object.values(res.restored).reduce((acc, n) => acc + n, 0);
      onRestored(
        `Backup restaurado (${totalRows} filas en 10 tablas · ${res.reembeddedEpisodic} recuerdos re-vectorizados a 0 €).`,
      );
      setFileName(null);
      setParsedSnapshot(null);
      setPreview(null);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo completar la restauración.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg space-y-4 rounded-xl border border-border bg-surface p-5 shadow-2xl">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Upload className="h-4 w-4 text-accent" />
            <h3 className="text-sm font-semibold text-fg">Restaurar backup JSON (Memoria Viva)</h3>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={resetAndClose}
            className="rounded p-1 text-fg-muted hover:text-fg disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs leading-relaxed text-fg-muted">
          Paso 1: selecciona tu archivo <code>espadaworks-brain-backup-*.json</code>. Verificamos su
          firma SHA-256 en modo simulación (<strong>dry-run</strong>) sin escribir nada hasta tu
          confirmación explícita. La restauración usa <code>upsert</code> seguro (no borra filas).
        </p>

        <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border bg-bg p-4 text-center text-xs text-fg-muted transition hover:border-accent/60 hover:text-fg">
          <Upload className="h-5 w-5 text-accent" />
          <span>{fileName ? `Archivo: ${fileName}` : 'Haz clic para elegir un backup .json'}</span>
          <input
            type="file"
            accept="application/json,.json"
            disabled={busy}
            className="hidden"
            onChange={(e) => {
              const chosen = e.currentTarget.files?.[0] ?? null;
              e.currentTarget.value = '';
              void handleFileSelect(chosen);
            }}
          />
        </label>

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-500">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {preview && (
          <div className="space-y-2.5 rounded-lg border border-emerald-500/35 bg-emerald-500/5 p-3 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              Checksum SHA-256 verificado ({preview.checksumSha256.slice(0, 12)})
            </div>
            <p className="text-[11px] text-fg-muted">
              Exportado el {new Date(preview.exportedAt).toLocaleString('es-ES')}
            </p>
            <div className="grid grid-cols-2 gap-1.5 text-[11px] text-fg">
              {Object.entries(preview.restored).map(([key, count]) => (
                <div
                  key={key}
                  className="flex items-center justify-between rounded bg-bg px-2 py-1"
                >
                  <span className="font-mono text-fg-muted">{key}</span>
                  <span className="font-semibold">{count}</span>
                </div>
              ))}
            </div>
            {preview.warnings.length > 0 && (
              <ul className="list-disc space-y-0.5 pl-4 text-[11px] text-amber-600 dark:text-amber-300">
                {preview.warnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <ActionButton type="button" variant="secondary" disabled={busy} onClick={resetAndClose}>
            Cancelar
          </ActionButton>
          <ActionButton
            type="button"
            loading={busy}
            disabled={!preview || busy}
            onClick={() => void handleConfirmRestore()}
          >
            Confirmar y restaurar
          </ActionButton>
        </div>
      </div>
    </div>
  );
}
