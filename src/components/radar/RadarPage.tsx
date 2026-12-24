/**
 * @file RadarPage.tsx
 * @module radar
 * @tags @tag:ui:screen @tag:flow:radar-24-7 @tag:data:radar_items
 * @summary Panel principal del Radar Autónomo 24/7 con briefings, feed filtrado y gestión de fuentes.
 */
'use client';

import { Radar, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import { brainApi } from '@/lib/brain/brain.client';
import type {
  RadarBriefing,
  RadarItem,
  RadarRelevance,
  RadarSource,
} from '@/lib/brain/brain.schemas';
import { RadarBriefingCard } from './RadarBriefingCard';
import { RadarItemCard } from './RadarItemCard';
import { RadarSourcesCard } from './RadarSourcesCard';

type RadarFilter = 'signal' | 'critical' | 'high' | 'medium' | 'all';

export function RadarPage() {
  const [tab, setTab] = useState<'feed' | 'sources'>('feed');
  const [filter, setFilter] = useState<RadarFilter>('signal');

  const [items, setItems] = useState<RadarItem[]>([]);
  const [sources, setSources] = useState<RadarSource[]>([]);
  const [briefings, setBriefings] = useState<RadarBriefing[]>([]);

  const [loading, setLoading] = useState(true);
  const [polling, setPolling] = useState(false);
  const [watchingScan, setWatchingScan] = useState(false);
  const [generatingBriefing, setGeneratingBriefing] = useState(false);
  const [busyItemId, setBusyItemId] = useState<string | null>(null);
  const [backlogSentIds, setBacklogSentIds] = useState<Record<string, boolean>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const watchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startWatchWindow = useCallback(() => {
    setWatchingScan(true);
    if (watchTimerRef.current) clearTimeout(watchTimerRef.current);
    watchTimerRef.current = setTimeout(() => {
      setWatchingScan(false);
      watchTimerRef.current = null;
    }, 60_000);
  }, []);

  useEffect(() => {
    return () => {
      if (watchTimerRef.current) clearTimeout(watchTimerRef.current);
    };
  }, []);

  const hasPendingItems = items.some((i) => i.triage_status === 'pending');

  const loadAll = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      setError(null);
      try {
        const relevanceParam: RadarRelevance | undefined =
          filter === 'critical' || filter === 'high' || filter === 'medium' ? filter : undefined;
        const [fetchedItems, fetchedSources, fetchedBriefings] = await Promise.all([
          brainApi.listRadarItems({
            relevance: relevanceParam,
            includeNoise: filter === 'all',
            limit: 50,
          }),
          brainApi.listRadarSources(),
          brainApi.listRadarBriefings(),
        ]);
        setItems(fetchedItems);
        setSources(fetchedSources);
        setBriefings(fetchedBriefings);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'No se pudo cargar el Radar');
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [filter],
  );

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (!hasPendingItems && !watchingScan) return;
    const timer = setInterval(() => {
      void loadAll(true);
    }, 4000);
    return () => clearInterval(timer);
  }, [hasPendingItems, watchingScan, loadAll]);

  async function handlePollNow() {
    setPolling(true);
    setNotice(null);
    setError(null);
    try {
      const res = await brainApi.pollRadarNow();
      startWatchWindow();
      setNotice(
        `Escaneo encolado para ${res.enqueued} fuente(s) activa(s). Actualizando en vivo automáticamente…`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al lanzar el escaneo');
    } finally {
      setPolling(false);
    }
  }

  async function handleGenerateBriefing() {
    setGeneratingBriefing(true);
    setNotice(null);
    setError(null);
    try {
      await brainApi.generateRadarBriefing();
      setNotice('Briefing generado y guardado (y enviado por Telegram si hubo señal).');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error generando briefing');
    } finally {
      setGeneratingBriefing(false);
    }
  }

  async function handlePromote(itemId: string) {
    setBusyItemId(itemId);
    setError(null);
    try {
      await brainApi.promoteRadarItem(itemId);
      setNotice('Promovido al Inbox de URLs para análisis profundo + Abogado del Diablo.');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo promover al Inbox');
    } finally {
      setBusyItemId(null);
    }
  }

  async function handleReanalyze(itemId: string) {
    setBusyItemId(itemId);
    setError(null);
    setNotice(null);
    try {
      const res = await brainApi.reanalyzeRadarItem(itemId);
      setItems((prev) => prev.map((it) => (it.id === itemId ? res.item : it)));
      if (res.mode === 'deep_analysis') {
        startWatchWindow();
        setNotice(
          'Reanálisis profundo encolado en Inbox. La tarjeta del Radar se actualizará automáticamente al terminar…',
        );
      } else {
        setNotice('Triaje rápido (0 €) relanzado. Actualizando en vivo automáticamente…');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo relanzar el análisis');
    } finally {
      setBusyItemId(null);
    }
  }

  async function handleSendToBacklog(itemId: string) {
    setBusyItemId(itemId);
    setError(null);
    try {
      const res = await brainApi.promoteRadarToBacklog(itemId);
      setBacklogSentIds((prev) => ({ ...prev, [itemId]: true }));
      setNotice(
        res.alreadyExisted
          ? 'Esta señal ya estaba en tu Backlog de Decisiones.'
          : 'Señal añadida al Backlog de Decisiones (arista creada en Memoria Viva).',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo pasar al Backlog');
    } finally {
      setBusyItemId(null);
    }
  }

  async function handleDismiss(itemId: string) {
    setBusyItemId(itemId);
    setError(null);
    try {
      await brainApi.dismissRadarItem(itemId);
      setItems((prev) => prev.filter((item) => item.id !== itemId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo descartar el item');
    } finally {
      setBusyItemId(null);
    }
  }

  const filterButtons: Array<{ key: RadarFilter; label: string }> = [
    { key: 'signal', label: 'Señal (sin ruido)' },
    { key: 'critical', label: 'Críticas' },
    { key: 'high', label: 'Altas' },
    { key: 'medium', label: 'Medias' },
    { key: 'all', label: 'Todo (con ruido)' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Radar Autónomo 24/7</h1>
          <p className="mt-1 text-sm text-fg-muted">
            Escucha RSS, GitHub Releases y newsletters, filtra el ruido a 0 € y clasifica impacto
            real sobre Venom y tus activos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ActionButton loading={polling} onClick={() => void handlePollNow()}>
            <Radar className="h-4 w-4" />
            Escanear ahora
          </ActionButton>
          <ActionButton variant="secondary" loading={loading} onClick={() => void loadAll()}>
            <RefreshCw className="h-4 w-4" />
            Actualizar
          </ActionButton>
        </div>
      </div>

      <div className="flex gap-2 border-b border-border pb-2">
        <button
          type="button"
          onClick={() => setTab('feed')}
          className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
            tab === 'feed'
              ? 'bg-accent text-accent-fg'
              : 'text-fg-muted hover:bg-surface-muted hover:text-fg'
          }`}
        >
          Señal y Briefings ({items.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('sources')}
          className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
            tab === 'sources'
              ? 'bg-accent text-accent-fg'
              : 'text-fg-muted hover:bg-surface-muted hover:text-fg'
          }`}
        >
          Fuentes y Newsletter ({sources.length})
        </button>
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

      {tab === 'sources' ? (
        <RadarSourcesCard sources={sources} onChanged={loadAll} />
      ) : (
        <div className="space-y-6">
          <RadarBriefingCard
            briefings={briefings}
            generating={generatingBriefing}
            onGenerate={() => void handleGenerateBriefing()}
          />

          <div className="flex flex-wrap items-center gap-2">
            {filterButtons.map((btn) => (
              <button
                key={btn.key}
                type="button"
                onClick={() => setFilter(btn.key)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  filter === btn.key
                    ? 'border-accent bg-accent text-accent-fg'
                    : 'border-border bg-surface text-fg-muted hover:text-fg'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {items.length === 0 ? (
            <SurfaceCard className="py-10 text-center text-sm text-fg-muted">
              No hay elementos para este filtro todavía. Pulsa{' '}
              <strong className="text-fg">Escanear ahora</strong> o pega una newsletter en la
              pestaña <strong className="text-fg">Fuentes y Newsletter</strong>.
            </SurfaceCard>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <RadarItemCard
                  key={item.id}
                  item={item}
                  busy={busyItemId === item.id}
                  inBacklog={Boolean(backlogSentIds[item.id])}
                  onPromote={(id) => void handlePromote(id)}
                  onReanalyze={(id) => void handleReanalyze(id)}
                  onSendToBacklog={(id) => void handleSendToBacklog(id)}
                  onDismiss={(id) => void handleDismiss(id)}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
