import { z } from 'zod';

export const deepHealthSchema = z.object({
  status: z.enum(['ok', 'degraded']),
  service: z.string(),
  mode: z.string(),
  timestamp: z.string(),
  database: z.object({
    connected: z.boolean(),
    latencyMs: z.number(),
    error: z.string().optional(),
  }),
  worker: z.object({
    workerId: z.string(),
    running: z.boolean(),
    lastTickAt: z.string().nullable(),
    processedCount: z.number(),
    failedCount: z.number(),
  }),
  llm: z.object({
    maxMonthlyBudgetUsd: z.number(),
    monthlySpendUsd: z.number(),
    providersConfigured: z.record(z.boolean()),
  }),
});

export const assetSchema = z.object({
  id: z.string().uuid(),
  slug: z.string(),
  name: z.string(),
  kind: z.enum(['core_engine', 'product', 'venture', 'service', 'client_project']),
  status: z.enum(['active', 'incubating', 'paused', 'archived']),
  priority: z.number(),
  summary: z.string(),
  tech_stack: z.array(z.string()),
  strategic_goals: z.string(),
  constraints: z.string(),
  repo_refs: z.array(z.unknown()),
  created_at: z.string(),
  updated_at: z.string(),
});

export const contextBlockSchema = z.object({
  id: z.string().uuid(),
  asset_id: z.string().uuid(),
  category: z.enum([
    'capabilities',
    'skills',
    'pain_points',
    'roadmap',
    'discard_criteria',
    'notes',
  ]),
  memory_tier: z.enum(['core', 'archival']),
  sensitivity: z.enum(['public_safe', 'private_only']),
  title: z.string(),
  content_md: z.string(),
  version: z.number(),
  is_active: z.boolean(),
  valid_from: z.string(),
  valid_until: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const lessonSchema = z.object({
  id: z.string().uuid(),
  scope: z.enum(['global', 'asset', 'analyzer', 'radar', 'voice']),
  asset_id: z.string().uuid().nullable(),
  title: z.string(),
  rule_md: z.string(),
  source_feedback: z.string(),
  sensitivity: z.enum(['public_safe', 'private_only']),
  confidence: z.number(),
  occurrences: z.number(),
  status: z.enum(['active', 'promote_to_guardrail', 'enforced', 'archived']),
  created_at: z.string(),
  updated_at: z.string(),
});

export const contextPackSchema = z.object({
  markdown: z.string(),
  estimatedTokens: z.number(),
  maxTokens: z.number(),
  allowPrivateData: z.boolean(),
  includedAssetsCount: z.number(),
  includedBlocksCount: z.number(),
  excludedPrivateCount: z.number(),
  includedLessonsCount: z.number(),
  truncated: z.boolean(),
});

export const brainJobSchema = z.object({
  id: z.string().uuid(),
  type: z.string(),
  status: z.enum(['queued', 'running', 'completed', 'failed', 'cancelled']),
  priority: z.number(),
  payload: z.record(z.unknown()),
  result: z.record(z.unknown()).nullable(),
  attempts: z.number(),
  max_attempts: z.number(),
  last_error: z.string().nullable(),
  worker_id: z.string().nullable(),
  correlation_id: z.string(),
  scheduled_for: z.string(),
  started_at: z.string().nullable(),
  finished_at: z.string().nullable(),
  created_at: z.string(),
});

export type DeepHealth = z.infer<typeof deepHealthSchema>;
export type Asset = z.infer<typeof assetSchema>;
export type ContextBlock = z.infer<typeof contextBlockSchema>;
export type BrainLesson = z.infer<typeof lessonSchema>;
export type ContextPack = z.infer<typeof contextPackSchema>;
export type BrainJob = z.infer<typeof brainJobSchema>;
