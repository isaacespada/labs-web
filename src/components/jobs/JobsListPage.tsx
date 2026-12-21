/**
 * @file JobsListPage.tsx
 * @module jobs
 * @tags @tag:ui:screen @tag:flow:jobs @tag:data:brain_jobs
 * @summary Monitor de la cola persistente brain_jobs con disparo de prueba E2E (system.ping).
 */
'use client';

import { Play, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import { brainApi } from '@/lib/brain/brain.client';
import type { BrainJob } from '@/lib/brain/brain.schemas';

function jobTone(status: BrainJob['status']) {
  if (status === 'completed') return 'success';
  if (status === 'failed') return 'danger';
  if (status === 'running') return 'info';
  return 'warning';
}

const jobTypeLabels: Record<string, string> = {
  'radar.poll_source': 'Radar · Leer fuente RSS/GitHub',
  'radar.triage_item': 'Radar · Clasificar novedad con IA',
  'radar.generate_briefing': 'Radar · Generar briefing diario',
  'analyzer.url': 'Inbox · Análisis profundo de URL',
  'system.ping': 'Sistema · Ping de prueba E2E',
};

function describeJob(job: BrainJob): string | null {
  const src = { ...(job.result ?? {}), ...job.payload };
  const title = typeof src.title === 'string' ? src.title : null;
  const sourceName = typeof src.sourceName === 'string' ? src.sourceName : null;
  const url = typeof src.url === 'string' ? src.url : null;
  if (title && sourceName) return `${title} — ${sourceName}`;
  if (title) return title;
  if (sourceName) return sourceName;
  if (url) return url;
  if (typeof src.itemId === 'string') return `Item ID: ${src.itemId.slice(0, 8)}…`;
  if (typeof src.sourceId === 'string') return `Fuente ID: ${src.sourceId.slice(0, 8)}…`;
  if (typeof src.analysisId === 'string') return `Análisis ID: ${src.analysisId.slice(0, 8)}…`;
  return null;
}

function formatJobDuration(job: BrainJob): string | null {
  if (!job.started_at) return null;
  const startMs = new Date(job.started_at).getTime();
  const endMs = job.finished_at ? new Date(job.finished_at).getTime() : Date.now();
  const diffMs = Math.max(0, endMs - startMs);
  if (diffMs < 1000) return `${diffMs} ms`;
  if (diffMs < 60_000) return `${(diffMs / 1000).toFixed(1)} s`;
  const mins = Math.floor(diffMs / 60_000);
  const secs = Math.round((diffMs % 60_000) / 1000);
  return `${mins}m ${secs}s`;
}

function renderOutcomeBadge(job: BrainJob) {
  const res = job.result;
  if (!res) return null;

  if (job.type === 'radar.triage_item') {
    if (res.status === 'duplicate') {
      return <StatusBadge tone="neutral">Duplicado</StatusBadge>;
    }
    const rel = typeof res.relevance === 'string' ? res.relevance : null;
    const score = typeof res.score === 'number' ? res.score : null;
    if (!rel) return null;
    const map: Record<string, { label: string; tone: 'danger' | 'warning' | 'info' | 'neutral' }> =
      {
        critical: { label: 'Crítica', tone: 'danger' },
        high: { label: 'Alta', tone: 'warning' },
        medium: { label: 'Media', tone: 'info' },
        noise: { label: 'Ruido', tone: 'neutral' },
      };
    const cfg = map[rel] ?? { label: rel, tone: 'neutral' as const };
    return (
      <StatusBadge tone={cfg.tone}>
        {cfg.label}
        {score !== null ? ` · ${score}/100` : ''}
      </StatusBadge>
    );
  }

  if (job.type === 'radar.poll_source' && typeof res.ingested === 'number') {
    return (
      <StatusBadge tone={res.ingested > 0 ? 'info' : 'neutral'}>
        +{res.ingested} nuevas
      </StatusBadge>
    );
  }

  if (job.type === 'analyzer.url' && typeof res.verdict === 'string') {
    const score = typeof res.impactScore === 'number' ? ` · ${res.impactScore}/100` : '';
    return <StatusBadge tone="info">{res.verdict}{score}</StatusBadge>;
  }

  if (job.type === 'radar.generate_briefing' && typeof res.itemsCount === 'number') {
    return <StatusBadge tone="info">{res.itemsCount} señales</StatusBadge>;
  }

  return null;
}

export function JobsListPage() {
  const [jobs, setJobs] = useState<BrainJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [pinging, setPinging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasActiveJobs = jobs.some((j) => j.status === 'queued' || j.status === 'running');

  const loadJobs = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const data = await brainApi.listJobs(30);
      setJobs(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cargando jobs');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  useEffect(() => {
    if (!hasActiveJobs) return;
    const timer = setInterval(() => {
      void loadJobs(true);
    }, 3000);
    return () => clearInterval(timer);
  }, [hasActiveJobs, loadJobs]);

  async function handlePing() {
    setPinging(true);
    setError(null);
    try {
      await brainApi.enqueuePingJob(`ping-${new Date().toISOString()}`);
      await loadJobs();
      setTimeout(() => void loadJobs(), 3500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo encolar el job ping');
    } finally {
      setPinging(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Cola de Trabajos</h1>
          <p className="mt-1 text-sm text-fg-muted">
            Trazabilidad de <code className="font-mono">brain_jobs</code> procesados por el worker
            24/7.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {hasActiveJobs && (
            <StatusBadge tone="info">
              <span className="h-2 w-2 animate-pulse rounded-full bg-sky-500" />
              En vivo (3s)
            </StatusBadge>
          )}
          <ActionButton variant="secondary" loading={loading} onClick={() => void loadJobs()}>
            <RefreshCw className="h-4 w-4" />
            Refrescar
          </ActionButton>
          <ActionButton loading={pinging} onClick={() => void handlePing()}>
            <Play className="h-4 w-4" />
            Disparar Ping E2E
          </ActionButton>
        </div>
      </div>

      {error && (
        <SurfaceCard className="border-red-500/30 bg-red-500/5 text-sm text-red-600 dark:text-red-400">
          {error}
        </SurfaceCard>
      )}

      <div className="space-y-3">
        {jobs.length === 0 && !loading ? (
          <SurfaceCard className="py-10 text-center text-sm text-fg-muted">
            No hay trabajos registrados todavía. Pulsa <strong>Disparar Ping E2E</strong> para
            verificar el worker.
          </SurfaceCard>
        ) : (
          jobs.map((job) => (
            <SurfaceCard key={job.id} className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge tone={jobTone(job.status)}>{job.status}</StatusBadge>
                  {renderOutcomeBadge(job)}
                  <span className="text-sm font-medium">
                    {jobTypeLabels[job.type] ?? job.type}
                  </span>
                  <span className="font-mono text-xs text-fg-muted">{job.type}</span>
                </div>
                <span className="font-mono text-xs text-fg-muted">
                  {formatJobDuration(job)
                    ? `${job.finished_at ? 'duración' : 'en curso'}: ${formatJobDuration(job)} · `
                    : ''}
                  intentos: {job.attempts}/{job.max_attempts} ·{' '}
                  {new Date(job.created_at).toLocaleString()}
                </span>
              </div>
              {describeJob(job) && (
                <div className="truncate text-sm text-fg/90">{describeJob(job)}</div>
              )}
              {job.result && (
                <details className="text-xs text-fg-muted">
                  <summary className="cursor-pointer select-none hover:text-fg">
                    Ver JSON técnico
                  </summary>
                  <pre className="mt-2 overflow-auto rounded-lg bg-bg p-2.5 font-mono text-xs text-fg-muted">
                    {JSON.stringify(job.result, null, 2)}
                  </pre>
                </details>
              )}
              {job.last_error && (
                <div className="rounded-lg bg-red-500/10 p-2.5 font-mono text-xs text-red-600 dark:text-red-400">
                  {job.last_error}
                </div>
              )}
            </SurfaceCard>
          ))
        )}
      </div>
    </div>
  );
}
