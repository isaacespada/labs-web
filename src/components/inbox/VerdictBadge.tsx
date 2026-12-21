/**
 * @file VerdictBadge.tsx
 * @module inbox
 * @tags @tag:ui:component @tag:flow:url-analyzer @tag:data:url_analyses
 * @summary Insignias semánticas de veredicto y calidad de extracción para análisis de enlaces.
 */
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { UrlAnalysis, UrlVerdictCode } from '@/lib/brain/brain.schemas';

const verdictConfig: Record<
  UrlVerdictCode,
  { label: string; tone: 'success' | 'info' | 'warning' | 'neutral' | 'danger' }
> = {
  NEW_SKILL_VENOM: { label: 'Skill para Venom', tone: 'success' },
  IMPROVE_EXISTING: { label: 'Mejorar existente', tone: 'info' },
  NEW_PRODUCT_IDEA: { label: 'Idea de producto', tone: 'success' },
  WATCHLIST: { label: 'Watchlist', tone: 'warning' },
  DISCARD: { label: 'Descartar', tone: 'neutral' },
};

export function VerdictBadge({ verdict }: { verdict: UrlVerdictCode | null }) {
  if (!verdict) return <StatusBadge tone="neutral">Sin veredicto</StatusBadge>;
  const cfg = verdictConfig[verdict];
  return <StatusBadge tone={cfg.tone}>{cfg.label}</StatusBadge>;
}

export function ExtractionQualityBadge({
  quality,
}: {
  quality: UrlAnalysis['extraction_quality'];
}) {
  if (quality === 'full') {
    return <StatusBadge tone="success">Extracción completa</StatusBadge>;
  }
  if (quality === 'partial') {
    return <StatusBadge tone="warning">⚠️ Extracción parcial</StatusBadge>;
  }
  return <StatusBadge tone="warning">⚠️ Solo metadatos</StatusBadge>;
}
