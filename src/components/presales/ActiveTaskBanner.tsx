/**
 * @file ActiveTaskBanner.tsx
 * @module presales
 * @tags @tag:ui:component @tag:flow:presales-studio
 * @summary Barra visible en vivo para tareas largas de pre-venta IA con botón STOP real (aborta el LLM en el servidor).
 */
'use client';

import { Square } from 'lucide-react';
import { ActionButton } from '@/components/ui/ActionButton';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import type { PresalesAsyncTask } from '@/lib/brain/presales.client';

interface ActiveTaskBannerProps {
  task: PresalesAsyncTask;
  cancelling: boolean;
  onCancel: () => void;
}

const KIND_LABELS: Record<PresalesAsyncTask['kind'], string> = {
  from_url: 'Auditoría web y maqueta',
  from_instagram: 'Auditoría Instagram y maqueta',
  mockup: 'Generación de maqueta IA',
  hotfix: 'Hotfix quirúrgico IA',
};

export function ActiveTaskBanner({ task, cancelling, onCancel }: ActiveTaskBannerProps) {
  return (
    <SurfaceCard className="flex flex-wrap items-center justify-between gap-3 border-amber-500/40 bg-amber-500/10 py-3">
      <div className="flex items-center gap-3 min-w-0">
        <span className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-amber-500" />
        <div className="min-w-0">
          <div className="text-xs font-semibold text-fg">
            {KIND_LABELS[task.kind]} en curso
          </div>
          <div className="truncate text-xs text-fg-muted">{task.stage}</div>
        </div>
      </div>
      <ActionButton
        type="button"
        variant="secondary"
        loading={cancelling}
        onClick={onCancel}
        className="border-red-500/50 bg-red-500/15 text-red-600 hover:bg-red-500/25 dark:text-red-400"
      >
        <Square className="h-3.5 w-3.5 fill-current" />
        Detener proceso
      </ActionButton>
    </SurfaceCard>
  );
}
