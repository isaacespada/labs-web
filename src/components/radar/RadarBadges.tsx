/**
 * @file RadarBadges.tsx
 * @module radar
 * @tags @tag:ui:component @tag:flow:radar-feed @tag:data:radar_items
 * @summary Insignias de relevancia, acción recomendada y canal para los elementos del Radar 24/7.
 */
'use client';

import { StatusBadge } from '@/components/ui/StatusBadge';
import type { RadarRecommendedAction, RadarRelevance } from '@/lib/brain/brain.schemas';

const relevanceConfig: Record<
  RadarRelevance,
  { label: string; tone: 'danger' | 'warning' | 'info' | 'neutral' }
> = {
  critical: { label: 'Crítica', tone: 'danger' },
  high: { label: 'Alta', tone: 'warning' },
  medium: { label: 'Media', tone: 'info' },
  noise: { label: 'Ruido', tone: 'neutral' },
};

const actionLabels: Record<RadarRecommendedAction, string> = {
  NEW_SKILL_VENOM: 'Skill Venom',
  IMPROVE_EXISTING: 'Mejora activo',
  NEW_PRODUCT_IDEA: 'Idea producto',
  WATCHLIST: 'Watchlist',
  IGNORE: 'Ignorar',
};

export function RadarRelevanceBadge({
  relevance,
  score,
}: {
  relevance: RadarRelevance | null;
  score: number | null;
}) {
  if (!relevance) {
    return <StatusBadge tone="neutral">Triaje pendiente</StatusBadge>;
  }
  const cfg = relevanceConfig[relevance];
  return (
    <StatusBadge tone={cfg.tone}>
      {cfg.label}
      {score !== null ? ` · ${score}/100` : ''}
    </StatusBadge>
  );
}

export function RadarActionBadge({ action }: { action: RadarRecommendedAction | null }) {
  if (!action) return null;
  const tone =
    action === 'NEW_SKILL_VENOM' || action === 'NEW_PRODUCT_IDEA'
      ? 'success'
      : action === 'IMPROVE_EXISTING'
        ? 'info'
        : 'neutral';
  return <StatusBadge tone={tone}>{actionLabels[action]}</StatusBadge>;
}
