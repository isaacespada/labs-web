/**
 * @file InboxListPage.tsx
 * @module inbox
 * @tags @tag:ui:screen @tag:flow:url-analyzer @tag:data:url_analyses
 * @summary Bandeja /brain/inbox para enviar enlaces, filtrar veredictos y revisar análisis bajo demanda.
 */
'use client';

import { ArrowRight, ExternalLink, RefreshCw, Send, Star } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { GoldenEvalsPanel } from '@/components/inbox/GoldenEvalsPanel';
import { ExtractionQualityBadge, VerdictBadge } from '@/components/inbox/VerdictBadge';
import { ActionButton } from '@/components/ui/ActionButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import { brainApi } from '@/lib/brain/brain.client';
import type { UrlAnalysis, UrlVerdictCode } from '@/lib/brain/brain.schemas';

const FILTER_OPTIONS: Array<{ value: UrlVerdictCode | 'ALL'; label: string }> = [
  { value: 'ALL', label: 'Todos' },
  { value: 'NEW_SKILL_VENOM', label: 'Skill Venom' },
  { value: 'IMPROVE_EXISTING', label: 'Mejora' },
  { value: 'NEW_PRODUCT_IDEA', label: 'Producto' },
  { value: 'WATCHLIST', label: 'Watchlist' },
  { value: 'DISCARD', label: 'Descartar' },
];

export function InboxListPage() {
  const [activeTab, setActiveTab] = useState<'inbox' | 'evals'>('inbox');
  const [items, setItems] = useState<UrlAnalysis[]>([]);
  const [filter, setFilter] = useState<UrlVerdictCode | 'ALL'>('ALL');
  const [url, setUrl] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [reanalyzingId, setReanalyzingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadItems = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      if (!silent) setError(null);
      try {
        const data = await brainApi.listAnalyses({
          verdict: filter === 'ALL' ? undefined : filter,
          limit: 40,
        });
        setItems(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error cargando análisis');
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [filter],
  );

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  // Auto-refresco suave mientras haya trabajos en curso
  useEffect(() => {
    const hasInFlight = items.some(
      (i) => i.status === 'queued' || i.status === 'extracting' || i.status === 'analyzing',
    );
    if (!hasInFlight) return;
    const timer = setInterval(() => void loadItems(true), 4000);
    return () => clearInterval(timer);
  }, [items, loadItems]);

  async function handleReanalyzeItem(analysisId: string) {
    setReanalyzingId(analysisId);
    setError(null);
    try {
      const updated = await brainApi.reanalyzeAnalysis(analysisId);
      setItems((prev) => prev.map((it) => (it.id === analysisId ? updated : it)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo relanzar el análisis');
    } finally {
      setReanalyzingId(null);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await brainApi.submitAnalysis({ url: url.trim(), user_note: note.trim() });
      setUrl('');
      setNote('');
      await loadItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo enviar la URL');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Inbox de URLs</h1>
          <p className="mt-1 text-sm text-fg-muted">
            Envía enlaces de GitHub, YouTube, TikTok, webs o PDFs (o compártelos a tu bot de
            Telegram) para obtener un veredicto accionable con tu Memoria Viva.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-border bg-surface p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('inbox')}
              className={`rounded-md px-3 py-1.5 font-medium transition ${
                activeTab === 'inbox'
                  ? 'bg-accent text-accent-fg'
                  : 'text-fg-muted hover:text-fg'
              }`}
            >
              Análisis de URLs
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('evals')}
              className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 font-medium transition ${
                activeTab === 'evals'
                  ? 'bg-accent text-accent-fg'
                  : 'text-fg-muted hover:text-fg'
              }`}
            >
              <Star className="h-3.5 w-3.5" />
              Golden Evals
            </button>
          </div>
          {activeTab === 'inbox' && (
            <ActionButton variant="secondary" loading={loading} onClick={() => void loadItems()}>
              <RefreshCw className="h-4 w-4" />
              Actualizar
            </ActionButton>
          )}
        </div>
      </div>

      {activeTab === 'evals' ? (
        <GoldenEvalsPanel />
      ) : (
        <>

      <SurfaceCard>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid gap-3 md:grid-cols-3">
            <input
              type="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://github.com/... o YouTube / TikTok / artículo"
              className="rounded-lg border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-accent md:col-span-2"
            />
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Nota opcional (ej. ¿sirve para Venom?)"
              className="rounded-lg border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-fg-muted">
              Ejecución Free-First (0 USD) · Abogado del Diablo automático si impacto ≥ 75.
            </span>
            <ActionButton type="submit" loading={submitting}>
              <Send className="h-4 w-4" />
              Analizar enlace
            </ActionButton>
          </div>
        </form>
      </SurfaceCard>

      <div className="flex flex-wrap gap-2">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setFilter(opt.value)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              filter === opt.value
                ? 'border-accent bg-accent text-accent-fg'
                : 'border-border bg-surface text-fg-muted hover:bg-surface-muted hover:text-fg'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {error && (
        <SurfaceCard className="border-red-500/30 bg-red-500/5 text-sm text-red-600 dark:text-red-400">
          {error}
        </SurfaceCard>
      )}

      <div className="space-y-3">
        {items.length === 0 && !loading ? (
          <SurfaceCard className="py-12 text-center text-sm text-fg-muted">
            No hay análisis todavía. Pega una URL arriba o envíasela a tu bot privado de Telegram.
          </SurfaceCard>
        ) : (
          items.map((item) => (
            <SurfaceCard key={item.id} className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge tone="neutral">{item.source_type}</StatusBadge>
                    <StatusBadge tone="neutral">{item.submitted_via}</StatusBadge>
                    {item.status === 'completed' ? (
                      <>
                        <VerdictBadge verdict={item.verdict} />
                        {item.impact_score !== null && (
                          <StatusBadge tone={item.impact_score >= 75 ? 'success' : 'info'}>
                            Impacto {item.impact_score}/100
                          </StatusBadge>
                        )}
                        <ExtractionQualityBadge quality={item.extraction_quality} />
                        {item.critic_json && (
                          <StatusBadge tone="warning">😈 Auditado</StatusBadge>
                        )}
                      </>
                    ) : (
                      <StatusBadge tone={item.status === 'failed' ? 'danger' : 'info'}>
                        {item.status}
                      </StatusBadge>
                    )}
                  </div>
                  <h2 className="mt-2 truncate text-base font-semibold">
                    {item.title || item.canonical_url}
                  </h2>
                  <a
                    href={item.canonical_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-xs text-fg-muted hover:underline"
                  >
                    {item.canonical_url}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <ActionButton
                    variant="secondary"
                    loading={
                      reanalyzingId === item.id ||
                      item.status === 'queued' ||
                      item.status === 'extracting' ||
                      item.status === 'analyzing'
                    }
                    disabled={
                      reanalyzingId === item.id ||
                      item.status === 'queued' ||
                      item.status === 'extracting' ||
                      item.status === 'analyzing'
                    }
                    onClick={() => void handleReanalyzeItem(item.id)}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Reanalizar
                  </ActionButton>
                  <Link
                    href={`/brain/inbox/${item.id}`}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-bg px-3 py-1.5 text-xs font-medium hover:bg-surface-muted"
                  >
                    Ver ficha
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {item.verdict_json?.executive_summary && (
                <p className="text-sm text-fg-muted">{item.verdict_json.executive_summary}</p>
              )}

              {item.error_message && (
                <div className="rounded-lg bg-red-500/10 p-2.5 font-mono text-xs text-red-600 dark:text-red-400">
                  {item.error_message}
                </div>
              )}
            </SurfaceCard>
          ))
        )}
      </div>
        </>
      )}
    </div>
  );
}
