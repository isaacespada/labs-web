/**
 * @file RadarItemCard.tsx
 * @module radar
 * @tags @tag:ui:card @tag:flow:radar-24-7 @tag:data:radar_items
 * @summary Tarjeta individual de señal del Radar con acciones de fuente, profundización, reanálisis y backlog.
 */
'use client';

import {
  Bell,
  ClipboardPlus,
  Clock,
  ExternalLink,
  Microscope,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';
import { ActionButton } from '@/components/ui/ActionButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import type { RadarItem } from '@/lib/brain/brain.schemas';
import { RadarActionBadge, RadarRelevanceBadge } from './RadarBadges';

function formatRadarDate(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

interface RadarItemCardProps {
  item: RadarItem;
  busy: boolean;
  inBacklog: boolean;
  onPromote: (id: string) => void;
  onReanalyze: (id: string) => void;
  onSendToBacklog: (id: string) => void;
  onDismiss: (id: string) => void;
}

export function RadarItemCard({
  item,
  busy,
  inBacklog,
  onPromote,
  onReanalyze,
  onSendToBacklog,
  onDismiss,
}: RadarItemCardProps) {
  const isPending = item.triage_status === 'pending';

  return (
    <SurfaceCard className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <RadarRelevanceBadge relevance={item.relevance} score={item.relevance_score} />
            <RadarActionBadge action={item.recommended_action} />
            <StatusBadge>{item.source_name}</StatusBadge>
            {item.matched_asset_slugs.map((slug) => (
              <StatusBadge key={slug} tone="info">
                {slug}
              </StatusBadge>
            ))}
            {item.alerted_via_telegram_at && (
              <StatusBadge tone="danger">
                <Bell className="h-3 w-3" />
                Alertada Telegram
              </StatusBadge>
            )}
            {item.promoted_analysis_id && <StatusBadge tone="success">Profundizado</StatusBadge>}
          </div>

          <h3 className="text-base font-semibold leading-snug">{item.title}</h3>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-fg-muted">
            {formatRadarDate(item.published_at) && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Publicada: {formatRadarDate(item.published_at)}
              </span>
            )}
            <span>Detectada: {formatRadarDate(item.created_at)}</span>
          </div>
          {item.summary_es && <p className="text-sm text-fg-muted">{item.summary_es}</p>}
          {item.why_it_matters && (
            <p className="text-xs text-fg">
              <span className="font-semibold">Impacto:</span> {item.why_it_matters}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {item.canonical_url.startsWith('http') && (
            <a
              href={item.canonical_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-fg-muted hover:bg-surface-muted hover:text-fg"
            >
              Fuente
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}

          {item.promoted_analysis_id ? (
            <Link
              href={`/brain/inbox/${item.promoted_analysis_id}`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400"
            >
              <Microscope className="h-3.5 w-3.5" />
              Ver análisis profundo →
            </Link>
          ) : (
            item.canonical_url.startsWith('http') && (
              <ActionButton variant="secondary" loading={busy} onClick={() => onPromote(item.id)}>
                <Microscope className="h-3.5 w-3.5" />
                Profundizar en Inbox
              </ActionButton>
            )
          )}

          <ActionButton
            variant="secondary"
            loading={busy || isPending}
            disabled={busy || isPending}
            onClick={() => onReanalyze(item.id)}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Reanalizar
          </ActionButton>

          {inBacklog ? (
            <Link
              href="/brain/backlog"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400"
            >
              ✓ En Backlog →
            </Link>
          ) : (
            <ActionButton
              variant="secondary"
              loading={busy}
              onClick={() => onSendToBacklog(item.id)}
            >
              <ClipboardPlus className="h-3.5 w-3.5" />
              A Backlog
            </ActionButton>
          )}

          <ActionButton variant="ghost" loading={busy} onClick={() => onDismiss(item.id)}>
            <XCircle className="h-3.5 w-3.5" />
            Descartar
          </ActionButton>
        </div>
      </div>
    </SurfaceCard>
  );
}
