/**
 * @file AssetsListPage.tsx
 * @module assets
 * @tags @tag:ui:screen @tag:flow:assets @tag:data:assets
 * @summary Vista de portfolio dinámico de activos conectados a la Memoria Viva de labs-brain.
 */
'use client';

import { ArrowRight, Plus } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { AssetCreateModal } from '@/components/assets/AssetCreateModal';
import { ActionButton } from '@/components/ui/ActionButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import { brainApi } from '@/lib/brain/brain.client';
import type { Asset } from '@/lib/brain/brain.schemas';

export function AssetsListPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const loadAssets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await brainApi.listAssets();
      setAssets(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cargando activos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAssets();
  }, [loadAssets]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Activos y Memoria Viva</h1>
          <p className="mt-1 text-sm text-fg-muted">
            Portfolio dinámico sin hardcodeo. Cada activo aporta contexto real al cerebro.
          </p>
        </div>
        <ActionButton onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Nuevo activo
        </ActionButton>
      </div>

      {error && (
        <SurfaceCard className="border-red-500/30 bg-red-500/5 text-sm text-red-600 dark:text-red-400">
          {error}
        </SurfaceCard>
      )}

      {loading ? (
        <div className="text-sm text-fg-muted">Cargando activos...</div>
      ) : assets.length === 0 ? (
        <SurfaceCard className="py-12 text-center">
          <p className="text-sm font-medium">Aún no hay activos registrados</p>
          <p className="mt-1 text-xs text-fg-muted">
            Crea tu primer activo (por ejemplo La Churrería o cualquier proyecto en cartera) para
            empezar a construir la Memoria Viva.
          </p>
          <div className="mt-4">
            <ActionButton onClick={() => setModalOpen(true)}>
              <Plus className="h-4 w-4" />
              Crear primer activo
            </ActionButton>
          </div>
        </SurfaceCard>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {assets.map((asset) => (
            <SurfaceCard key={asset.id} className="flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold">{asset.name}</h2>
                    <div className="font-mono text-xs text-fg-muted">{asset.slug}</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <StatusBadge tone={asset.status === 'active' ? 'success' : 'neutral'}>
                      {asset.status}
                    </StatusBadge>
                    <StatusBadge tone="info">P{asset.priority}</StatusBadge>
                  </div>
                </div>
                <p className="mt-3 text-sm text-fg-muted">
                  {asset.summary || 'Sin resumen definido todavía.'}
                </p>
                {asset.tech_stack.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {asset.tech_stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md bg-surface-muted px-2 py-0.5 font-mono text-[11px] text-fg-muted"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 flex justify-end border-t border-border pt-3">
                <Link
                  href={`/brain/assets/${asset.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium hover:underline"
                >
                  Gestionar memoria
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </SurfaceCard>
          ))}
        </div>
      )}

      <AssetCreateModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={(created) => setAssets((prev) => [created, ...prev])}
      />
    </div>
  );
}
