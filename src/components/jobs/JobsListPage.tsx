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

export function JobsListPage() {
  const [jobs, setJobs] = useState<BrainJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [pinging, setPinging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await brainApi.listJobs(30);
      setJobs(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cargando jobs');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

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
        <div className="flex items-center gap-2">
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
                <div className="flex items-center gap-2">
                  <StatusBadge tone={jobTone(job.status)}>{job.status}</StatusBadge>
                  <span className="font-mono text-sm font-medium">{job.type}</span>
                </div>
                <span className="font-mono text-xs text-fg-muted">
                  intentos: {job.attempts}/{job.max_attempts} ·{' '}
                  {new Date(job.created_at).toLocaleString()}
                </span>
              </div>
              {job.result && (
                <pre className="overflow-auto rounded-lg bg-bg p-2.5 font-mono text-xs text-fg-muted">
                  {JSON.stringify(job.result, null, 2)}
                </pre>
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
