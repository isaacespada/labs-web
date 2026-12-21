/**
 * @file AssetDetailPage.tsx
 * @module assets
 * @tags @tag:ui:screen @tag:flow:memory @tag:data:asset_context_blocks
 * @summary Editor de bloques Core/Archival, sensibilidad, lecciones (Regla de Tres) y vista previa del Context Pack.
 */
'use client';

import { ArrowLeft, Eye, Plus, ShieldAlert, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AssetReposCard } from '@/components/assets/AssetReposCard';
import { ActionButton } from '@/components/ui/ActionButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import { brainApi } from '@/lib/brain/brain.client';
import type {
  Asset,
  BrainLesson,
  ContextBlock,
  ContextPack,
} from '@/lib/brain/brain.schemas';

export function AssetDetailPage({ slug }: { slug: string }) {
  const [asset, setAsset] = useState<Asset | null>(null);
  const [blocks, setBlocks] = useState<ContextBlock[]>([]);
  const [lessons, setLessons] = useState<BrainLesson[]>([]);
  const [pack, setPack] = useState<ContextPack | null>(null);
  const [allowPrivatePreview, setAllowPrivatePreview] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Nuevo bloque de contexto
  const [blockTitle, setBlockTitle] = useState('');
  const [blockCategory, setBlockCategory] = useState<ContextBlock['category']>('capabilities');
  const [blockTier, setBlockTier] = useState<ContextBlock['memory_tier']>('core');
  const [blockSensitivity, setBlockSensitivity] =
    useState<ContextBlock['sensitivity']>('public_safe');
  const [blockContent, setBlockContent] = useState('');

  // Nueva lección
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonRule, setLessonRule] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const loadedAsset = await brainApi.getAsset(slug);
      setAsset(loadedAsset);
      const [loadedBlocks, loadedLessons, preview] = await Promise.all([
        brainApi.listContextBlocks(loadedAsset.id),
        brainApi.listLessons(loadedAsset.id),
        brainApi.previewContextPack({
          assetSlug: slug,
          allowPrivateData: allowPrivatePreview,
        }),
      ]);
      setBlocks(loadedBlocks);
      setLessons(loadedLessons);
      setPack(preview);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cargando detalle del activo');
    } finally {
      setLoading(false);
    }
  }, [slug, allowPrivatePreview]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function handleAddBlock(event: FormEvent) {
    event.preventDefault();
    if (!asset) return;
    setSaving(true);
    try {
      await brainApi.createContextBlock({
        asset_id: asset.id,
        category: blockCategory,
        memory_tier: blockTier,
        sensitivity: blockSensitivity,
        title: blockTitle.trim(),
        content_md: blockContent.trim(),
      });
      setBlockTitle('');
      setBlockContent('');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error guardando bloque');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteBlock(id: string) {
    setError(null);
    try {
      await brainApi.deleteContextBlock(id);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error eliminando bloque');
    }
  }

  async function handleAddLesson(event: FormEvent) {
    event.preventDefault();
    if (!asset) return;
    setSaving(true);
    try {
      await brainApi.createLesson({
        scope: 'asset',
        asset_id: asset.id,
        title: lessonTitle.trim(),
        rule_md: lessonRule.trim(),
        sensitivity: 'public_safe',
      });
      setLessonTitle('');
      setLessonRule('');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error guardando lección');
    } finally {
      setSaving(false);
    }
  }

  async function handleOccurLesson(id: string) {
    await brainApi.incrementLessonOccurrence(id);
    await loadAll();
  }

  if (loading && !asset) {
    return <div className="text-sm text-fg-muted">Cargando memoria del activo...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link
            href="/brain/assets"
            className="mb-2 inline-flex items-center gap-1 text-xs text-fg-muted hover:text-fg"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver a Activos
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">{asset?.name ?? slug}</h1>
          <p className="mt-1 text-sm text-fg-muted">{asset?.summary}</p>
        </div>
      </div>

      {error && (
        <SurfaceCard className="border-red-500/30 bg-red-500/5 text-sm text-red-600 dark:text-red-400">
          {error}
        </SurfaceCard>
      )}

      {asset && <AssetReposCard asset={asset} onSynced={loadAll} />}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <SurfaceCard>
            <h2 className="text-base font-semibold">Añadir bloque de Memoria Viva</h2>
            <form onSubmit={handleAddBlock} className="mt-4 space-y-3">
              <input
                required
                value={blockTitle}
                onChange={(e) => setBlockTitle(e.target.value)}
                placeholder="Título del bloque (ej. Guardrails actuales)"
                className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
              />
              <div className="grid gap-2 sm:grid-cols-3">
                <select
                  value={blockCategory}
                  onChange={(e) => setBlockCategory(e.target.value as ContextBlock['category'])}
                  className="rounded-lg border border-border bg-bg px-2.5 py-2 text-xs"
                >
                  <option value="capabilities">capabilities</option>
                  <option value="skills">skills</option>
                  <option value="pain_points">pain_points</option>
                  <option value="roadmap">roadmap</option>
                  <option value="discard_criteria">discard_criteria</option>
                  <option value="notes">notes</option>
                </select>
                <select
                  value={blockTier}
                  onChange={(e) => setBlockTier(e.target.value as ContextBlock['memory_tier'])}
                  className="rounded-lg border border-border bg-bg px-2.5 py-2 text-xs"
                >
                  <option value="core">tier: core</option>
                  <option value="archival">tier: archival</option>
                </select>
                <select
                  value={blockSensitivity}
                  onChange={(e) =>
                    setBlockSensitivity(e.target.value as ContextBlock['sensitivity'])
                  }
                  className="rounded-lg border border-border bg-bg px-2.5 py-2 text-xs"
                >
                  <option value="public_safe">public_safe (Free OK)</option>
                  <option value="private_only">private_only (Nunca Free)</option>
                </select>
              </div>
              <textarea
                required
                rows={3}
                value={blockContent}
                onChange={(e) => setBlockContent(e.target.value)}
                placeholder="Contenido Markdown conciso..."
                className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
              />
              <ActionButton type="submit" loading={saving}>
                <Plus className="h-4 w-4" />
                Guardar bloque
              </ActionButton>
            </form>
          </SurfaceCard>

          <SurfaceCard>
            <h2 className="text-base font-semibold">Bloques activos ({blocks.length})</h2>
            <div className="mt-3 space-y-3">
              {blocks.length === 0 ? (
                <p className="text-xs text-fg-muted">Sin bloques todavía.</p>
              ) : (
                blocks.map((block) => (
                  <div
                    key={block.id}
                    className="rounded-lg border border-border bg-bg p-3.5 text-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-medium">{block.title}</div>
                      <button
                        type="button"
                        onClick={() => void handleDeleteBlock(block.id)}
                        aria-label="Eliminar bloque"
                        className="text-fg-muted hover:text-red-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <StatusBadge tone="info">{block.category}</StatusBadge>
                      <StatusBadge tone={block.memory_tier === 'core' ? 'success' : 'neutral'}>
                        {block.memory_tier}
                      </StatusBadge>
                      <StatusBadge
                        tone={block.sensitivity === 'private_only' ? 'warning' : 'neutral'}
                      >
                        {block.sensitivity}
                      </StatusBadge>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-xs text-fg-muted">
                      {block.content_md}
                    </p>
                  </div>
                ))
              )}
            </div>
          </SurfaceCard>

          <SurfaceCard>
            <h2 className="text-base font-semibold">Lecciones y Regla de Tres ({lessons.length})</h2>
            <form onSubmit={handleAddLesson} className="mt-3 space-y-2.5">
              <input
                required
                value={lessonTitle}
                onChange={(e) => setLessonTitle(e.target.value)}
                placeholder="Título de la lección o corrección"
                className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
              />
              <textarea
                required
                rows={2}
                value={lessonRule}
                onChange={(e) => setLessonRule(e.target.value)}
                placeholder="Regla aprendida para futuros análisis..."
                className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
              />
              <ActionButton type="submit" variant="secondary" loading={saving}>
                Añadir lección
              </ActionButton>
            </form>

            <div className="mt-4 space-y-2.5">
              {lessons.map((lesson) => (
                <div key={lesson.id} className="rounded-lg border border-border bg-bg p-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-fg">{lesson.title}</span>
                    <div className="flex items-center gap-1.5">
                      <StatusBadge
                        tone={lesson.status === 'promote_to_guardrail' ? 'warning' : 'neutral'}
                      >
                        {lesson.occurrences}x · {lesson.status}
                      </StatusBadge>
                      <button
                        type="button"
                        onClick={() => void handleOccurLesson(lesson.id)}
                        className="rounded border border-border px-2 py-0.5 font-mono hover:bg-surface-muted"
                      >
                        +1
                      </button>
                    </div>
                  </div>
                  <p className="mt-1.5 text-fg-muted">{lesson.rule_md}</p>
                </div>
              ))}
            </div>
          </SurfaceCard>
        </div>

        <SurfaceCard className="h-fit">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-fg-muted" />
              <h2 className="text-base font-semibold">Vista previa del Context Pack</h2>
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-xs text-fg-muted">
              <input
                type="checkbox"
                checked={allowPrivatePreview}
                onChange={(e) => setAllowPrivatePreview(e.target.checked)}
              />
              Incluir <code className="font-mono">private_only</code>
            </label>
          </div>

          {pack && (
            <div className="mt-3 space-y-3">
              <div className="flex flex-wrap gap-2">
                <StatusBadge tone="info">
                  ~{pack.estimatedTokens} / {pack.maxTokens} tokens
                </StatusBadge>
                <StatusBadge tone={pack.excludedPrivateCount > 0 ? 'warning' : 'success'}>
                  <ShieldAlert className="h-3 w-3" />
                  {pack.excludedPrivateCount} privados excluidos
                </StatusBadge>
              </div>
              <pre className="max-h-[540px] overflow-auto rounded-lg border border-border bg-bg p-4 font-mono text-xs leading-relaxed text-fg">
                {pack.markdown}
              </pre>
            </div>
          )}
        </SurfaceCard>
      </div>
    </div>
  );
}
