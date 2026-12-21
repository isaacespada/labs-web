/**
 * @file BacklogCreateModal.tsx
 * @module backlog
 * @tags @tag:ui:modal @tag:flow:backlog @tag:data:brain_backlog
 * @summary Modal para añadir manualmente una idea, mejora o tarea al Backlog de Decisiones.
 */
'use client';

import { useState, type FormEvent } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { DialogModal } from '@/components/ui/DialogModal';
import { brainApi } from '@/lib/brain/brain.client';
import type { Asset, BacklogItem, BacklogItemKind } from '@/lib/brain/brain.schemas';

interface BacklogCreateModalProps {
  open: boolean;
  assets: Asset[];
  onClose: () => void;
  onCreated: () => Promise<void>;
}

export function BacklogCreateModal({
  open,
  assets,
  onClose,
  onCreated,
}: BacklogCreateModalProps) {
  const [title, setTitle] = useState('');
  const [assetId, setAssetId] = useState<string>(assets[0]?.id ?? '');
  const [kind, setKind] = useState<BacklogItemKind>('improve_asset');
  const [priorityText, setPriorityText] = useState('75');
  const [effort, setEffort] = useState<BacklogItem['effort_level']>('medium');
  const [sourceUrl, setSourceUrl] = useState('');
  const [summary, setSummary] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const priority = Math.min(100, Math.max(0, Number.parseInt(priorityText, 10) || 60));
      await brainApi.createBacklogItem({
        title: title.trim(),
        asset_id: assetId || null,
        kind,
        priority_score: priority,
        effort_level: effort,
        summary_md: summary.trim(),
        source_url: sourceUrl.trim() || null,
      });
      setTitle('');
      setSummary('');
      setSourceUrl('');
      await onCreated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear la tarea');
    } finally {
      setSaving(false);
    }
  }

  return (
    <DialogModal
      open={open}
      onClose={onClose}
      title="Nueva propuesta en Backlog"
      description="Apunta una mejora, nueva skill de Venom o idea propia para priorizar y generar su comanda."
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3">
        {error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-600 dark:text-red-400">
            {error}
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-medium text-fg-muted">Título accionable</label>
          <input
            type="text"
            required
            placeholder="Ej. Añadir skill de auditoría de CVEs a Venom"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-fg-muted">Activo destino</label>
            <select
              value={assetId}
              onChange={(e) => setAssetId(e.target.value)}
              className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm"
            >
              <option value="">General / Sin activo</option>
              {assets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.slug})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-fg-muted">Categoría</label>
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as BacklogItemKind)}
              className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm"
            >
              <option value="new_skill_venom">Skill Venom</option>
              <option value="improve_asset">Mejora activo</option>
              <option value="security_hardening">Seguridad</option>
              <option value="new_product_idea">Idea producto</option>
              <option value="research">Investigación</option>
            </select>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-fg-muted">
              Prioridad (0–100)
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={priorityText}
              onChange={(e) => setPriorityText(e.target.value.replace(/[^0-9]/g, ''))}
              className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-fg-muted">Esfuerzo</label>
            <select
              value={effort}
              onChange={(e) => setEffort(e.target.value as BacklogItem['effort_level'])}
              className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm"
            >
              <option value="low">Bajo</option>
              <option value="medium">Medio</option>
              <option value="high">Alto</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-fg-muted">
            Enlace de referencia (opcional)
          </label>
          <input
            type="url"
            placeholder="https://..."
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-fg-muted">Contexto / Resumen</label>
          <textarea
            rows={3}
            placeholder="Qué queremos lograr y por qué aporta valor."
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <ActionButton type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </ActionButton>
          <ActionButton type="submit" loading={saving}>
            Crear propuesta
          </ActionButton>
        </div>
      </form>
    </DialogModal>
  );
}
