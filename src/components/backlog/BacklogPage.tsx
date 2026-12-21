/**
 * @file BacklogPage.tsx
 * @module backlog
 * @tags @tag:ui:screen @tag:flow:backlog @tag:data:brain_backlog
 * @summary Bandeja de Decisiones / Backlog de Isakespada Labs con pestañas por estado y puente de comandas para Venom.
 */
'use client';

import { Plus, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import { brainApi } from '@/lib/brain/brain.client';
import type { Asset, BacklogItem, BacklogItemStatus } from '@/lib/brain/brain.schemas';
import { BacklogCreateModal } from './BacklogCreateModal';
import { BacklogItemCard } from './BacklogItemCard';

type BacklogTab = 'proposed' | 'approved' | 'active' | 'done' | 'dismissed';

const tabDefs: Array<{ key: BacklogTab; label: string; statuses: BacklogItemStatus[] }> = [
  { key: 'proposed', label: 'Por decidir', statuses: ['proposed'] },
  { key: 'approved', label: 'Aprobadas', statuses: ['approved'] },
  { key: 'active', label: 'En curso / PR', statuses: ['in_progress', 'pr_ready'] },
  { key: 'done', label: 'Hechas', statuses: ['done'] },
  { key: 'dismissed', label: 'Descartadas', statuses: ['dismissed'] },
];

export function BacklogPage() {
  const [items, setItems] = useState<BacklogItem[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [tab, setTab] = useState<BacklogTab>('proposed');
  const [assetFilter, setAssetFilter] = useState<string>('');
  const [createOpen, setCreateOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [fetchedItems, fetchedAssets] = await Promise.all([
        brainApi.listBacklogItems({ limit: 150 }),
        brainApi.listAssets(),
      ]);
      setItems(fetchedItems);
      setAssets(fetchedAssets);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar el Backlog');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const assetNameById = useMemo(
    () => new Map(assets.map((a) => [a.id, a.name])),
    [assets],
  );

  const filteredByAsset = useMemo(
    () => (assetFilter ? items.filter((i) => i.asset_id === assetFilter) : items),
    [items, assetFilter],
  );

  const currentTabStatuses = tabDefs.find((t) => t.key === tab)?.statuses ?? ['proposed'];
  const visibleItems = filteredByAsset.filter((i) => currentTabStatuses.includes(i.status));

  function handleUpdated(updated: BacklogItem, msg?: string) {
    setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
    if (msg) setNotice(msg);
  }

  function handleDeleted(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id));
    setNotice('Propuesta eliminada del Backlog.');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Backlog de Decisiones</h1>
          <p className="mt-1 text-sm text-fg-muted">
            Convierte señales del Radar y análisis del Inbox en decisiones priorizadas y comandas
            técnicas listas para Venom.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ActionButton onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Nueva tarea
          </ActionButton>
          <ActionButton variant="secondary" loading={loading} onClick={() => void loadAll()}>
            <RefreshCw className="h-4 w-4" />
            Actualizar
          </ActionButton>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex flex-wrap gap-2">
          {tabDefs.map((t) => {
            const count = filteredByAsset.filter((i) => t.statuses.includes(i.status)).length;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  tab === t.key
                    ? 'bg-accent text-accent-fg'
                    : 'text-fg-muted hover:bg-surface-muted hover:text-fg'
                }`}
              >
                {t.label} ({count})
              </button>
            );
          })}
        </div>

        <select
          value={assetFilter}
          onChange={(e) => setAssetFilter(e.target.value)}
          className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs"
        >
          <option value="">Todos los activos</option>
          {assets.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <SurfaceCard className="border-red-500/30 bg-red-500/5 py-3 text-xs text-red-600 dark:text-red-400">
          {error}
        </SurfaceCard>
      )}
      {notice && (
        <SurfaceCard className="border-emerald-500/30 bg-emerald-500/5 py-3 text-xs text-emerald-700 dark:text-emerald-400">
          {notice}
        </SurfaceCard>
      )}

      {visibleItems.length === 0 ? (
        <SurfaceCard className="py-10 text-center text-sm text-fg-muted">
          No hay propuestas en esta pestaña todavía. Pasa cualquier hallazgo desde{' '}
          <strong className="text-fg">Radar 24/7</strong> o{' '}
          <strong className="text-fg">Inbox URLs</strong>, o crea una con{' '}
          <strong className="text-fg">Nueva tarea</strong>.
        </SurfaceCard>
      ) : (
        <div className="space-y-3">
          {visibleItems.map((item) => (
            <BacklogItemCard
              key={item.id}
              item={item}
              assetName={item.asset_id ? (assetNameById.get(item.asset_id) ?? null) : null}
              onUpdated={handleUpdated}
              onDeleted={handleDeleted}
            />
          ))}
        </div>
      )}

      <BacklogCreateModal
        open={createOpen}
        assets={assets}
        onClose={() => setCreateOpen(false)}
        onCreated={loadAll}
      />
    </div>
  );
}
