/**
 * @file AssetReposCard.tsx
 * @module assets
 * @tags @tag:ui:card @tag:flow:asset-git-sync @tag:data:assets
 * @summary Gestor de repositorios Git vinculados a un activo y sincronización determinista [AUTO-GIT] a 0 €.
 */
'use client';

import { GitBranch, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import { brainApi } from '@/lib/brain/brain.client';
import type { Asset, RepoRef } from '@/lib/brain/brain.schemas';

interface AssetReposCardProps {
  asset: Asset;
  onSynced: () => Promise<void>;
}

export function AssetReposCard({ asset, onSynced }: AssetReposCardProps) {
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [branch, setBranch] = useState('main');
  const [localPath, setLocalPath] = useState('');

  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function saveRepos(nextRepos: RepoRef[]): Promise<boolean> {
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      await brainApi.updateAsset(asset.slug, { repo_refs: nextRepos });
      await onSynced();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error guardando repositorios');
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleAddRepo(e: FormEvent) {
    e.preventDefault();
    if (!label.trim() || !url.trim()) return;
    const next: RepoRef[] = [
      ...asset.repo_refs,
      {
        label: label.trim(),
        url: url.trim(),
        branch: branch.trim() || 'main',
        ...(localPath.trim() ? { local_path: localPath.trim() } : {}),
      },
    ];
    const ok = await saveRepos(next);
    if (!ok) return;
    setLabel('');
    setUrl('');
    setBranch('main');
    setLocalPath('');
    setFeedback('Repositorio vinculado. Pulsa Sincronizar Git para leer versiones y scripts reales.');
  }

  async function handleRemoveRepo(index: number) {
    const next = asset.repo_refs.filter((_, i) => i !== index);
    await saveRepos(next);
  }

  async function handleSyncNow() {
    setSyncing(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await brainApi.syncAssetGit(asset.slug);
      const errors = res.results.filter((r) => r.status === 'error');
      const okLines = res.results
        .filter((r) => r.status === 'synced')
        .map(
          (r) =>
            `${r.label} (${r.sourceMethod}${r.nodeVersion ? `, ${r.nodeVersion}` : ''}, ${r.scriptsCount} scripts)`,
        );
      if (errors.length > 0) {
        setError(errors.map((e) => `${e.label}: ${e.error}`).join(' · '));
      }
      if (okLines.length > 0) {
        setFeedback(`Sincronizado en Memoria Viva: ${okLines.join(' · ')}`);
      }
      await onSynced();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error sincronizando repos Git');
    } finally {
      setSyncing(false);
    }
  }

  return (
    <SurfaceCard className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-fg-muted" />
            <h2 className="text-base font-semibold">
              Repositorios Git vinculados ({asset.repo_refs.length})
            </h2>
          </div>
          <p className="mt-1 text-xs text-fg-muted">
            El cerebro lee <code className="font-mono">package.json</code>,{' '}
            <code className="font-mono">Dockerfile</code>, scripts y carpetas reales (0 tokens) para
            evitar alucinaciones de versiones o agentes.
          </p>
        </div>

        <ActionButton
          variant="primary"
          loading={syncing}
          disabled={asset.repo_refs.length === 0}
          onClick={() => void handleSyncNow()}
        >
          <RefreshCw className="h-4 w-4" />
          Sincronizar Git (0 €)
        </ActionButton>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-600 dark:text-red-400">
          {error}
        </div>
      )}
      {feedback && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-xs text-emerald-700 dark:text-emerald-400">
          {feedback}
        </div>
      )}

      {asset.repo_refs.length > 0 && (
        <div className="divide-y divide-border rounded-lg border border-border">
          {asset.repo_refs.map((repo, idx) => (
            <div
              key={`${repo.url}-${idx}`}
              className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
            >
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-fg">{repo.label}</span>
                  <StatusBadge>{repo.branch || 'main'}</StatusBadge>
                  {repo.local_path && (
                    <StatusBadge tone="info">local: {repo.local_path}</StatusBadge>
                  )}
                </div>
                <div className="truncate font-mono text-[11px] text-fg-muted">{repo.url}</div>
              </div>
              <ActionButton
                variant="ghost"
                loading={saving}
                onClick={() => void handleRemoveRepo(idx)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </ActionButton>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={(e) => void handleAddRepo(e)} className="grid gap-2.5 md:grid-cols-12">
        <input
          type="text"
          required
          placeholder="Etiqueta (ej. Venom Core)"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="rounded-lg border border-border bg-bg px-3 py-2 text-xs md:col-span-3"
        />
        <input
          type="url"
          required
          placeholder="https://github.com/org/repo"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="rounded-lg border border-border bg-bg px-3 py-2 text-xs md:col-span-4"
        />
        <input
          type="text"
          placeholder="Rama (main)"
          value={branch}
          onChange={(e) => setBranch(e.target.value)}
          className="rounded-lg border border-border bg-bg px-3 py-2 text-xs md:col-span-1"
        />
        <input
          type="text"
          placeholder="Ruta local opc. (ej. ../la-churreria)"
          value={localPath}
          onChange={(e) => setLocalPath(e.target.value)}
          className="rounded-lg border border-border bg-bg px-3 py-2 text-xs md:col-span-2"
        />
        <div className="md:col-span-2">
          <ActionButton type="submit" variant="secondary" loading={saving} className="w-full">
            <Plus className="h-3.5 w-3.5" />
            Vincular
          </ActionButton>
        </div>
      </form>
    </SurfaceCard>
  );
}
