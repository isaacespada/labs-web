/**
 * @file LivingBrainPanel.tsx
 * @module assistant
 * @tags @tag:ui:panel @tag:flow:living-brain
 * @summary Panel de control de Cerebro Vivo: Aprobaciones Interrupt-and-Resume + historial, Working Memory editable y Memoria Episódica 0 €.
 */
'use client';

import { AlertTriangle, Brain, Download, RefreshCw, Upload } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import {
  livingBrainApi,
  type EpisodicMemoryItem,
  type PendingAction,
  type ProcessTierConfig,
  type WorkingMemorySection,
} from '@/lib/brain/living-brain.client';
import { ApprovalsTab } from './ApprovalsTab';
import { BackupRestoreModal } from './BackupRestoreModal';
import { EpisodicMemoryTab } from './EpisodicMemoryTab';
import { ProcessTiersTab, type EditableBrainTier } from './ProcessTiersTab';
import { WorkingMemoryTab } from './WorkingMemoryTab';

interface LivingBrainPanelProps {
  activeConversationId: string | null;
  refreshSignal: number;
  onActionExecuted: (summaryMd: string) => void;
}

export function LivingBrainPanel({
  activeConversationId,
  refreshSignal,
  onActionExecuted,
}: LivingBrainPanelProps) {
  const [tab, setTab] = useState<'approvals' | 'memory' | 'episodic' | 'tiers'>('approvals');
  const [approvalFilter, setApprovalFilter] = useState<'pending' | 'all'>('pending');
  const [actions, setActions] = useState<PendingAction[]>([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [sections, setSections] = useState<WorkingMemorySection[]>([]);
  const [episodic, setEpisodic] = useState<EpisodicMemoryItem[]>([]);
  const [tiers, setTiers] = useState<ProcessTierConfig[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [dirtyKeys, setDirtyKeys] = useState<Set<string>>(new Set());
  const dirtyKeysRef = useRef<Set<string>>(new Set());

  const [busyId, setBusyId] = useState<string | null>(null);
  const [reflecting, setReflecting] = useState(false);
  const [downloadingBackup, setDownloadingBackup] = useState(false);
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    try {
      const [p, pendingOnly, w, e, t] = await Promise.all([
        livingBrainApi.listPendingActions(approvalFilter),
        approvalFilter === 'pending'
          ? Promise.resolve<PendingAction[] | null>(null)
          : livingBrainApi.listPendingActions('pending'),
        livingBrainApi.listWorkingMemory(),
        livingBrainApi.listEpisodicMemory(),
        livingBrainApi.listProcessTiers().catch(() => [] as ProcessTierConfig[]),
      ]);
      setLoadError(null);
      setActions(p);
      setPendingCount(pendingOnly ? pendingOnly.length : p.length);
      setSections(w);
      setEpisodic(e);
      setTiers(t);
      setDrafts((prev) => {
        const next = { ...prev };
        for (const sec of w) {
          if (!dirtyKeysRef.current.has(sec.section_key)) next[sec.section_key] = sec.content_md;
        }
        return next;
      });
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'No se pudo cargar Cerebro Vivo (verifica que ejecutaste scratch/update_layer6_living_brain.sql en Supabase).',
      );
    }
  }, [approvalFilter]);

  useEffect(() => {
    void loadAll();
  }, [loadAll, refreshSignal]);

  function handleDraftChange(sectionKey: string, value: string) {
    setDrafts((prev) => ({ ...prev, [sectionKey]: value }));
    const nextDirty = new Set(dirtyKeysRef.current);
    nextDirty.add(sectionKey);
    dirtyKeysRef.current = nextDirty;
    setDirtyKeys(nextDirty);
  }

  async function handleApprove(id: string) {
    setBusyId(id);
    setError(null);
    setNotice(null);
    try {
      const res = await livingBrainApi.approveAction(id);
      setNotice(res.summaryMd);
      onActionExecuted(res.summaryMd);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error ejecutando la acción');
    } finally {
      setBusyId(null);
    }
  }

  async function handleReject(id: string) {
    setBusyId(id);
    setError(null);
    try {
      const res = await livingBrainApi.rejectAction(id);
      setNotice(res.summaryMd);
      onActionExecuted(res.summaryMd);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cancelando la acción');
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveSection(sec: WorkingMemorySection) {
    setBusyId(sec.section_key);
    setError(null);
    try {
      await livingBrainApi.saveWorkingMemory(sec.section_key, {
        title: sec.title,
        content_md: drafts[sec.section_key] ?? sec.content_md,
        is_permanent: sec.is_permanent,
        expires_days: sec.is_permanent ? null : 30,
      });
      const nextDirty = new Set(dirtyKeysRef.current);
      nextDirty.delete(sec.section_key);
      dirtyKeysRef.current = nextDirty;
      setDirtyKeys(nextDirty);
      setNotice(`Working Memory actualizada (${sec.title}).`);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar la sección');
    } finally {
      setBusyId(null);
    }
  }

  async function handleCreateSection(payload: {
    section_key: string;
    title: string;
    content_md: string;
    is_permanent: boolean;
  }): Promise<boolean> {
    setBusyId('__create__');
    setError(null);
    try {
      await livingBrainApi.saveWorkingMemory(payload.section_key, {
        title: payload.title,
        content_md: payload.content_md,
        is_permanent: payload.is_permanent,
        expires_days: payload.is_permanent ? null : 30,
      });
      setNotice(`Sección "${payload.title}" añadida a Working Memory.`);
      await loadAll();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear la sección');
      return false;
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteEpisodic(id: string) {
    setBusyId(id);
    setError(null);
    try {
      await livingBrainApi.deleteEpisodicMemory(id);
      setEpisodic((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo borrar el recuerdo');
    } finally {
      setBusyId(null);
    }
  }

  async function handleUpdateTier(processKey: string, label: string, tier: EditableBrainTier) {
    setBusyId(`tier:${processKey}`);
    setError(null);
    setNotice(null);
    try {
      const updated = await livingBrainApi.updateProcessTier(processKey, tier);
      setTiers((prev) => prev.map((t) => (t.process_key === processKey ? updated : t)));
      setNotice(`Tier de "${label}" actualizado a Tier ${updated.default_tier}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar el Tier del proceso');
    } finally {
      setBusyId(null);
    }
  }

  async function handleReflectNow() {
    if (!activeConversationId) return;
    setReflecting(true);
    setError(null);
    try {
      const res = await livingBrainApi.triggerReflect(activeConversationId);
      setNotice(
        `Reflexión 0 € completada: ${res.observationsSaved} recuerdos guardados${res.lessonSaved ? ' + 1 lección nueva' : ''}.`,
      );
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo ejecutar la reflexión');
    } finally {
      setReflecting(false);
    }
  }

  async function handleDownloadBackup() {
    setDownloadingBackup(true);
    setError(null);
    try {
      const snapshot = await livingBrainApi.exportBackup();
      const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `espadaworks-brain-backup-${snapshot.exportedAt.slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNotice(`Backup descargado (SHA-256 ${snapshot.checksumSha256.slice(0, 12)}).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo descargar el backup JSON');
    } finally {
      setDownloadingBackup(false);
    }
  }

  return (
    <SurfaceCard className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Brain className="h-4 w-4 text-accent" />
          <h2 className="text-sm font-semibold">Cerebro Vivo</h2>
          {pendingCount > 0 && <StatusBadge tone="warning">{pendingCount} pendiente(s)</StatusBadge>}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['approvals', `Aprobaciones (${pendingCount})`],
              ['memory', `Working Memory (${sections.length})`],
              ['episodic', `Memoria Episódica (${episodic.length})`],
              ['tiers', `Tiers IA (${tiers.length})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                tab === key
                  ? 'bg-accent text-accent-fg'
                  : 'border border-border bg-bg text-fg-muted hover:text-fg'
              }`}
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            disabled={downloadingBackup}
            onClick={() => void handleDownloadBackup()}
            title="Descargar snapshot JSON completo de la Memoria Viva (0 €)"
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-bg px-2.5 py-1 text-xs font-medium text-fg-muted transition hover:text-fg disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            {downloadingBackup ? 'Exportando…' : 'Backup JSON'}
          </button>
          <button
            type="button"
            onClick={() => setRestoreOpen(true)}
            title="Restaurar un backup JSON con simulación previa (dry-run)"
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-bg px-2.5 py-1 text-xs font-medium text-fg-muted transition hover:text-fg"
          >
            <Upload className="h-3.5 w-3.5" />
            Restaurar
          </button>
        </div>
      </div>

      {loadError && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            {loadError}
          </span>
          <button
            type="button"
            onClick={() => void loadAll()}
            className="inline-flex items-center gap-1 rounded border border-amber-500/40 px-2 py-0.5 text-[11px] hover:bg-amber-500/15"
          >
            <RefreshCw className="h-3 w-3" />
            Reintentar
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500">
          {error}
        </div>
      )}
      {notice && (
        <div className="whitespace-pre-wrap rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-600 dark:text-emerald-400">
          {notice}
        </div>
      )}

      {tab === 'approvals' && (
        <ApprovalsTab
          actions={actions}
          filter={approvalFilter}
          busyId={busyId}
          onChangeFilter={setApprovalFilter}
          onApprove={(id) => void handleApprove(id)}
          onReject={(id) => void handleReject(id)}
        />
      )}

      {tab === 'memory' && (
        <WorkingMemoryTab
          sections={sections}
          drafts={drafts}
          dirtyKeys={dirtyKeys}
          busyKey={busyId}
          onDraftChange={handleDraftChange}
          onSaveSection={(sec) => void handleSaveSection(sec)}
          onCreateSection={handleCreateSection}
        />
      )}

      {tab === 'episodic' && (
        <EpisodicMemoryTab
          episodic={episodic}
          busyId={busyId}
          reflecting={reflecting}
          canReflect={Boolean(activeConversationId)}
          onReflectNow={() => void handleReflectNow()}
          onDelete={(id) => void handleDeleteEpisodic(id)}
        />
      )}
      {tab === 'tiers' && (
        <ProcessTiersTab
          tiers={tiers}
          busyKey={busyId}
          onChangeTier={(key, label, nextTier) => void handleUpdateTier(key, label, nextTier)}
        />
      )}
      <BackupRestoreModal
        open={restoreOpen}
        onClose={() => setRestoreOpen(false)}
        onRestored={(summary) => {
          setNotice(summary);
          void loadAll();
        }}
      />
    </SurfaceCard>
  );
}
