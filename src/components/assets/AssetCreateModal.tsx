/**
 * @file AssetCreateModal.tsx
 * @module assets
 * @tags @tag:ui:modal @tag:flow:assets @tag:data:assets
 * @summary Modal canónico para registrar un nuevo activo editable en la Memoria Viva.
 */
'use client';

import { useState, type FormEvent } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { DialogModal } from '@/components/ui/DialogModal';
import { brainApi } from '@/lib/brain/brain.client';
import type { Asset } from '@/lib/brain/brain.schemas';

interface AssetCreateModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (asset: Asset) => void;
}

export function AssetCreateModal({ open, onClose, onCreated }: AssetCreateModalProps) {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [kind, setKind] = useState<Asset['kind']>('product');
  const [priorityText, setPriorityText] = useState('80');
  const [summary, setSummary] = useState('');
  const [techStackText, setTechStackText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function autoSlug(value: string) {
    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const parsedPriority = Number.parseInt(priorityText, 10);
      const priority = Number.isFinite(parsedPriority)
        ? Math.min(100, Math.max(1, parsedPriority))
        : 50;

      const created = await brainApi.createAsset({
        slug: slug.trim() || autoSlug(name),
        name: name.trim(),
        kind,
        priority,
        summary: summary.trim(),
        tech_stack: techStackText
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
      });
      setName('');
      setSlug('');
      setSlugTouched(false);
      setPriorityText('80');
      setSummary('');
      setTechStackText('');
      onCreated(created);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear el activo');
    } finally {
      setLoading(false);
    }
  }

  return (
    <DialogModal
      open={open}
      onClose={onClose}
      title="Nuevo activo en cartera"
      description="Los activos son registros 100% editables que alimentan el Context Pack de Labs Brain."
    >
      {error && (
        <div className="mb-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-fg-muted">Nombre</label>
            <input
              required
              value={name}
              onChange={(e) => {
                const nextName = e.target.value;
                setName(nextName);
                if (!slugTouched) setSlug(autoSlug(nextName));
              }}
              placeholder="Ej. Venom"
              className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-fg-muted">Slug (kebab-case)</label>
            <input
              required
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
              placeholder="venom"
              className="w-full rounded-lg border border-border bg-bg px-3 py-2 font-mono text-sm outline-none focus:border-accent"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-fg-muted">Tipo</label>
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as Asset['kind'])}
              className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
            >
              <option value="core_engine">Motor Core</option>
              <option value="product">Producto</option>
              <option value="venture">Idea / Venture</option>
              <option value="service">Servicio</option>
              <option value="client_project">Proyecto Cliente</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-fg-muted">Prioridad (1-100)</label>
            <input
              type="text"
              inputMode="numeric"
              required
              value={priorityText}
              onChange={(e) => {
                const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 3);
                setPriorityText(digitsOnly);
              }}
              placeholder="80"
              className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-fg-muted">Resumen estratégico</label>
          <textarea
            rows={3}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Qué resuelve, quién lo usa y cuál es su papel actual."
            className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-fg-muted">
            Stack técnico (separado por comas)
          </label>
          <input
            value={techStackText}
            onChange={(e) => setTechStackText(e.target.value)}
            placeholder="TypeScript, Supabase, Next.js, Docker"
            className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <ActionButton type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </ActionButton>
          <ActionButton type="submit" loading={loading}>
            Crear activo
          </ActionButton>
        </div>
      </form>
    </DialogModal>
  );
}
