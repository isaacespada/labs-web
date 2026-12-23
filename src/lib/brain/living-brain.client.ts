import { z } from 'zod';
import { brainRequest } from './brain.http';

export const workingMemorySectionSchema = z.object({
  id: z.string().uuid(),
  section_key: z.string(),
  title: z.string(),
  content_md: z.string(),
  is_permanent: z.boolean(),
  expires_at: z.string().nullable(),
  updated_by: z.enum(['owner', 'agent', 'sleep_observer']),
  updated_at: z.string(),
});

export const pendingActionSchema = z.object({
  id: z.string().uuid(),
  conversation_id: z.string().uuid().nullable(),
  channel: z.enum(['telegram', 'web', 'phone']),
  tool_name: z.string(),
  summary_es: z.string(),
  args_json: z.record(z.unknown()),
  estimated_cost_usd: z.coerce.number(),
  risk_level: z.enum(['low', 'medium', 'high']),
  status: z.enum(['pending', 'approved', 'rejected', 'executed', 'failed', 'expired']),
  error_message: z.string().nullable(),
  expires_at: z.string(),
  created_at: z.string(),
});

export const episodicMemorySchema = z.object({
  id: z.string().uuid(),
  conversation_id: z.string().uuid().nullable(),
  kind: z.enum(['observation', 'decision', 'preference', 'correction', 'episode_summary']),
  importance: z.enum(['low', 'medium', 'high', 'critical']),
  summary_md: z.string(),
  tags: z.array(z.string()),
  expires_at: z.string().nullable(),
  created_at: z.string(),
});

export const processTierSchema = z.object({
  process_key: z.string(),
  label: z.string(),
  default_tier: z.enum(['C', 'B', 'A', 'S']),
  description: z.string(),
  updated_by: z.enum(['system', 'owner', 'agent']),
  updated_at: z.string(),
});

export const backupSnapshotSchema = z.object({
  schemaVersion: z.number(),
  exportedAt: z.string(),
  source: z.string(),
  checksumSha256: z.string(),
  counts: z.record(z.number()),
  data: z.record(z.unknown()),
});

export const backupRestoreResultSchema = z.object({
  dryRun: z.boolean(),
  checksumValid: z.boolean(),
  exportedAt: z.string(),
  checksumSha256: z.string(),
  restored: z.record(z.number()),
  reembeddedEpisodic: z.number(),
  warnings: z.array(z.string()),
});

export type WorkingMemorySection = z.infer<typeof workingMemorySectionSchema>;
export type PendingAction = z.infer<typeof pendingActionSchema>;
export type EpisodicMemoryItem = z.infer<typeof episodicMemorySchema>;
export type ProcessTierConfig = z.infer<typeof processTierSchema>;
export type BackupSnapshot = z.infer<typeof backupSnapshotSchema>;
export type BackupRestoreResult = z.infer<typeof backupRestoreResultSchema>;

const approvalOutcomeSchema = z.object({
  action: pendingActionSchema,
  summaryMd: z.string(),
  spokenSummary: z.string(),
});

export const livingBrainApi = {
  listWorkingMemory: (): Promise<WorkingMemorySection[]> =>
    brainRequest('/api/v1/living-brain/working-memory', z.array(workingMemorySectionSchema)),

  saveWorkingMemory: (
    sectionKey: string,
    payload: {
      title: string;
      content_md: string;
      is_permanent: boolean;
      expires_days?: number | null;
    },
  ): Promise<WorkingMemorySection> =>
    brainRequest(
      `/api/v1/living-brain/working-memory/${encodeURIComponent(sectionKey)}`,
      workingMemorySectionSchema,
      { method: 'PUT', body: JSON.stringify(payload) },
    ),

  listPendingActions: (status: 'pending' | 'all' = 'pending'): Promise<PendingAction[]> =>
    brainRequest(
      `/api/v1/living-brain/pending-actions?status=${status}`,
      z.array(pendingActionSchema),
    ),

  approveAction: (id: string) =>
    brainRequest(
      `/api/v1/living-brain/pending-actions/${encodeURIComponent(id)}/approve`,
      approvalOutcomeSchema,
      { method: 'POST', body: JSON.stringify({}) },
    ),

  rejectAction: (id: string) =>
    brainRequest(
      `/api/v1/living-brain/pending-actions/${encodeURIComponent(id)}/reject`,
      approvalOutcomeSchema,
      { method: 'POST', body: JSON.stringify({}) },
    ),

  listEpisodicMemory: (): Promise<EpisodicMemoryItem[]> =>
    brainRequest('/api/v1/living-brain/episodic-memory', z.array(episodicMemorySchema)),

  deleteEpisodicMemory: (id: string): Promise<{ deleted: true; id: string }> =>
    brainRequest(
      `/api/v1/living-brain/episodic-memory/${encodeURIComponent(id)}`,
      z.object({ deleted: z.literal(true), id: z.string() }),
      { method: 'DELETE' },
    ),

  listProcessTiers: (): Promise<ProcessTierConfig[]> =>
    brainRequest('/api/v1/living-brain/tiers', z.array(processTierSchema)),

  updateProcessTier: (
    processKey: string,
    defaultTier: 'C' | 'B' | 'A',
  ): Promise<ProcessTierConfig> =>
    brainRequest(
      `/api/v1/living-brain/tiers/${encodeURIComponent(processKey)}`,
      processTierSchema,
      { method: 'PATCH', body: JSON.stringify({ default_tier: defaultTier }) },
    ),

  triggerReflect: (conversationId: string) =>
    brainRequest(
      `/api/v1/living-brain/reflect/${encodeURIComponent(conversationId)}`,
      z.object({
        observationsSaved: z.number(),
        lessonSaved: z.boolean(),
        prunedEpisodic: z.number(),
        expiredActions: z.number(),
      }),
      { method: 'POST', body: JSON.stringify({}) },
    ),

  exportBackup: (): Promise<BackupSnapshot> =>
    brainRequest('/api/v1/living-brain/backup', backupSnapshotSchema),

  restoreBackup: (
    snapshot: unknown,
    opts: { dryRun: boolean; reembedEpisodic?: boolean },
  ): Promise<BackupRestoreResult> =>
    brainRequest('/api/v1/living-brain/backup/restore', backupRestoreResultSchema, {
      method: 'POST',
      body: JSON.stringify({
        snapshot,
        dry_run: opts.dryRun,
        reembed_episodic: opts.reembedEpisodic !== false,
      }),
    }),
};
