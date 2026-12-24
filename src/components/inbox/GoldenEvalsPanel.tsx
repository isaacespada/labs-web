/**
 * @file GoldenEvalsPanel.tsx
 * @module inbox
 * @tags @tag:ui:panel @tag:flow:golden-evals @tag:data:brain_eval_cases
 * @summary Banco de pruebas Golden Evals dentro de /brain/inbox: ejecuta exámenes contra Tiers o modelos concretos y gestiona vigencia.
 */
'use client';

import { CheckCircle2, Play, RefreshCw, XCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { GoldenEvalCaseCard } from '@/components/inbox/GoldenEvalCaseCard';
import { ActionButton } from '@/components/ui/ActionButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import { brainApi } from '@/lib/brain/brain.client';
import type { UrlVerdictCode } from '@/lib/brain/brain.schemas';
import {
  evalsApi,
  type EvalCase,
  type EvalRunRow,
  type EvalSuiteRunSummary,
  type TestableModel,
} from '@/lib/brain/evals.client';

export function GoldenEvalsPanel() {
  const [cases, setCases] = useState<EvalCase[]>([]);
  const [availableAssets, setAvailableAssets] = useState<string[]>([]);
  const [models, setModels] = useState<TestableModel[]>([]);
  const [runs, setRuns] = useState<EvalRunRow[]>([]);
  const [showArchived, setShowArchived] = useState(false);
  const [targetSelection, setTargetSelection] = useState<string>('tier:C');
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [busyCaseId, setBusyCaseId] = useState<string | null>(null);
  const [lastSummary, setLastSummary] = useState<EvalSuiteRunSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [caseList, modelList, runList, assetList] = await Promise.all([
        evalsApi.listCases(true),
        evalsApi.listTestableModels(),
        evalsApi.listRuns(20),
        brainApi.listAssets().catch(() => []),
      ]);
      setCases(caseList);
      setModels(modelList.filter((m) => m.key_configured));
      setRuns(runList);
      setAvailableAssets(
        assetList.filter((a) => a.status !== 'archived').map((a) => a.slug),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cargando Golden Evals');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const activeCases = cases.filter((c) => c.is_active && c.suite === 'url_verdict');
  const archivedCount = cases.filter((c) => !c.is_active).length;
  const visibleCases = showArchived ? cases : cases.filter((c) => c.is_active);

  async function handleRunSuite() {
    setRunning(true);
    setError(null);
    try {
      let summary: EvalSuiteRunSummary;
      if (targetSelection.startsWith('tier:')) {
        const tier = targetSelection.slice(5) as 'C' | 'B' | 'A';
        summary = await evalsApi.runSuite({ tier });
      } else {
        const sep = targetSelection.indexOf('::');
        const provider = targetSelection.slice(0, sep) as TestableModel['provider'];
        const model = targetSelection.slice(sep + 2);
        const selected = models.find((m) => m.provider === provider && m.model === model);
        const derivedTier: 'C' | 'B' | 'A' =
          selected?.is_free_tier || (selected?.output_cost_per_1m_usd ?? 0) <= 2
            ? 'C'
            : (selected?.output_cost_per_1m_usd ?? 0) <= 11
              ? 'B'
              : 'A';
        summary = await evalsApi.runSuite({
          tier: derivedTier,
          target_provider: provider,
          target_model: model,
        });
      }
      setLastSummary(summary);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error ejecutando Golden Evals');
    } finally {
      setRunning(false);
    }
  }

  async function handleToggleActive(item: EvalCase) {
    setBusyCaseId(item.id);
    setError(null);
    try {
      await evalsApi.updateCase(item.id, { is_active: !item.is_active });
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar el caso');
    } finally {
      setBusyCaseId(null);
    }
  }

  async function handleSaveEdit(
    id: string,
    expectedVerdict: UrlVerdictCode,
    matchedAssetSlugs: string[],
    notes: string,
  ): Promise<boolean> {
    setBusyCaseId(id);
    setError(null);
    try {
      await evalsApi.updateCase(id, {
        expected_verdict: expectedVerdict,
        matched_asset_slugs: matchedAssetSlugs,
        notes: notes.trim(),
      });
      await loadAll();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el cambio');
      return false;
    } finally {
      setBusyCaseId(null);
    }
  }

  async function handleDelete(item: EvalCase) {
    if (!window.confirm(`¿Eliminar definitivamente el Golden Eval "${item.name}"?`)) return;
    setBusyCaseId(item.id);
    setError(null);
    try {
      await evalsApi.deleteCase(item.id);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo eliminar el caso');
    } finally {
      setBusyCaseId(null);
    }
  }

  return (
    <div className="space-y-5">
      <SurfaceCard className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">Banco de Exámenes (Golden Evals)</h2>
            <p className="mt-1 text-xs text-fg-muted">
              Compara objetivamente modelos o Tiers con tus casos reales congelados. ITV semanal
              automática los domingos a las 23:00 (0 €): silencio si aprueba ≥ 80 %, alerta en
              Telegram si baja.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone="info">{activeCases.length} activos</StatusBadge>
            <ActionButton variant="secondary" loading={loading} onClick={() => void loadAll()}>
              <RefreshCw className="h-3.5 w-3.5" />
            </ActionButton>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-border pt-3">
          <select
            value={targetSelection}
            onChange={(e) => setTargetSelection(e.target.value)}
            className="min-w-[260px] flex-1 rounded-lg border border-border bg-bg px-3 py-2 text-xs outline-none focus:border-accent"
          >
            <optgroup label="Por Tier (cascada real del Brain)">
              <option value="tier:C">Tier C · Económico (gratis primero)</option>
              <option value="tier:B">Tier B · Pro (Sonnet / Flash)</option>
              <option value="tier:A">Tier A · Hardcore (Opus / Gemini Pro)</option>
            </optgroup>
            {models.length > 0 && (
              <optgroup label="Modelo concreto (brain_model_routing)">
                {models.map((m) => (
                  <option key={`${m.provider}::${m.model}`} value={`${m.provider}::${m.model}`}>
                    {m.provider} / {m.model} ({m.is_free_tier ? '0 € gratis' : `$${m.output_cost_per_1m_usd}/1M out`})
                  </option>
                ))}
              </optgroup>
            )}
          </select>

          <ActionButton
            loading={running}
            disabled={activeCases.length === 0}
            onClick={() => void handleRunSuite()}
          >
            <Play className="h-3.5 w-3.5" />
            Ejecutar Golden Evals ({activeCases.length})
          </ActionButton>
        </div>
      </SurfaceCard>

      {error && (
        <SurfaceCard className="border-red-500/30 bg-red-500/5 text-sm text-red-600 dark:text-red-400">
          {error}
        </SurfaceCard>
      )}

      {lastSummary && (
        <SurfaceCard className="space-y-3 border-accent/40">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold">Resultado de la pasada</h3>
              <StatusBadge tone={lastSummary.passRate >= 0.8 ? 'success' : 'warning'}>
                {Math.round(lastSummary.passRate * 100)}% ({lastSummary.passed}/{lastSummary.total})
              </StatusBadge>
              <StatusBadge tone="neutral">
                {lastSummary.provider} / {lastSummary.model}
              </StatusBadge>
            </div>
            <span className="font-mono text-xs text-fg-muted">
              {lastSummary.avgLatencyMs} ms/caso · ${lastSummary.totalCostUsd.toFixed(5)} USD
            </span>
          </div>

          {lastSummary.truncatedByTimeBudget && (
            <p className="rounded bg-amber-500/10 px-2.5 py-1.5 text-xs text-amber-700 dark:text-amber-400">
              Pausa preventiva antes del límite HTTP de Cloudflare: quedaron{' '}
              {lastSummary.remainingCases ?? 0} caso(s) pendientes.
            </p>
          )}

          <div className="space-y-2">
            {lastSummary.results.map((r) => (
              <div
                key={r.caseId}
                className={`rounded-lg border p-3 text-xs ${
                  r.passed
                    ? 'border-emerald-500/30 bg-emerald-500/5'
                    : 'border-red-500/30 bg-red-500/5'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-medium">
                    {r.passed ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-500" />
                    )}
                    <span>{r.caseName}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                    <span>Esperado: {r.expectedVerdict}</span>
                    <span>·</span>
                    <span>Dijo: {r.actualVerdict ?? 'ERROR'}</span>
                    <span>·</span>
                    <span>{Math.round(r.score * 100)}%</span>
                    <span>·</span>
                    <span className="text-fg-muted">
                      {r.provider}/{r.model}
                    </span>
                  </div>
                </div>
                {!r.passed && r.verdictMatched && r.assetMatched === false && (
                  <p className="mt-1.5 rounded bg-amber-500/10 px-2 py-1 text-amber-800 dark:text-amber-300">
                    <strong>Veredicto OK ({r.actualVerdict}), pero activo incorrecto:</strong>{' '}
                    esperaba [{r.expectedAssets.join(', ')}] y devolvió [
                    {r.actualAssets.join(', ') || 'ninguno'}].
                  </p>
                )}
                {(r.error || r.modelReason) && (
                  <p className="mt-1.5 text-fg-muted">
                    <strong className="text-fg">Motivo del modelo:</strong>{' '}
                    {r.error ? `Error: ${r.error}` : r.modelReason}
                  </p>
                )}
              </div>
            ))}
          </div>
        </SurfaceCard>
      )}

      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Casos guardados ({visibleCases.length})</h3>
        <button
          type="button"
          onClick={() => setShowArchived((v) => !v)}
          className="text-xs text-fg-muted underline-offset-2 hover:text-fg hover:underline"
        >
          {showArchived ? 'Ocultar archivados' : `Mostrar archivados (${archivedCount})`}
        </button>
      </div>

      {visibleCases.length === 0 && !loading ? (
        <SurfaceCard className="py-10 text-center text-sm text-fg-muted">
          Aún no tienes Golden Evals activos. Entra en cualquier ficha de análisis y pulsa{' '}
          <strong>⭐ Golden Eval</strong> (o corrige un criterio con la casilla activada).
        </SurfaceCard>
      ) : (
        <div className="space-y-3">
          {visibleCases.map((item) => (
            <GoldenEvalCaseCard
              key={item.id}
              item={item}
              availableAssets={availableAssets}
              busy={busyCaseId === item.id}
              onSaveEdit={handleSaveEdit}
              onToggleActive={handleToggleActive}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {runs.length > 0 && (
        <SurfaceCard className="space-y-3">
          <h3 className="text-sm font-semibold">Últimas ejecuciones ({runs.length})</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border text-fg-muted">
                <tr>
                  <th className="pb-2 pr-3 font-medium">Caso</th>
                  <th className="pb-2 pr-3 font-medium">Modelo</th>
                  <th className="pb-2 pr-3 font-medium">Resultado</th>
                  <th className="pb-2 pr-3 font-medium">Latencia</th>
                  <th className="pb-2 font-medium">Coste</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {runs.slice(0, 15).map((run) => (
                  <tr key={run.id}>
                    <td className="max-w-[220px] truncate py-2 pr-3">{run.case_name}</td>
                    <td className="py-2 pr-3 font-mono text-[11px]">
                      {run.provider}/{run.model}
                    </td>
                    <td className="py-2 pr-3">
                      <StatusBadge tone={run.passed ? 'success' : 'danger'}>
                        {run.passed ? '✓' : '✗'} {Math.round(run.score * 100)}%
                      </StatusBadge>
                    </td>
                    <td className="py-2 pr-3 font-mono text-[11px] text-fg-muted">
                      {run.latency_ms ?? '-'} ms
                    </td>
                    <td className="py-2 font-mono text-[11px] text-fg-muted">
                      ${run.cost_usd.toFixed(5)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SurfaceCard>
      )}
    </div>
  );
}
