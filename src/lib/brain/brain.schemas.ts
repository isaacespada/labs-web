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

export const repoRefSchema = z.object({
  label: z.string(),
  url: z.string(),
  branch: z.string().default('main'),
  local_path: z.string().optional(),
});

export const assetGitSyncResultSchema = z.object({
  assetSlug: z.string(),
  syncedCount: z.number(),
  results: z.array(
    z.object({
      label: z.string(),
      url: z.string(),
      sourceMethod: z.enum(['local-fs', 'github-api']),
      blockId: z.string(),
      nodeVersion: z.string().nullable(),
      scriptsCount: z.number(),
      status: z.enum(['synced', 'error']),
      error: z.string().optional(),
    }),
  ),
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
  repo_refs: z.array(repoRefSchema).default([]),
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
export type RepoRef = z.infer<typeof repoRefSchema>;
export type AssetGitSyncResult = z.infer<typeof assetGitSyncResultSchema>;
export type Asset = z.infer<typeof assetSchema>;
export type ContextBlock = z.infer<typeof contextBlockSchema>;
export type BrainLesson = z.infer<typeof lessonSchema>;
export type ContextPack = z.infer<typeof contextPackSchema>;
export type BrainJob = z.infer<typeof brainJobSchema>;

export const urlVerdictCodeSchema = z.enum([
  'NEW_SKILL_VENOM',
  'IMPROVE_EXISTING',
  'NEW_PRODUCT_IDEA',
  'WATCHLIST',
  'DISCARD',
]);

export const alterEgoSparkSchema = z.object({
  lever: z.enum(['model_inversion', 'trojan_horse', 'unexpected_cross', 'asymmetry_10x']).optional(),
  axis: z.enum(['brain_self', 'core_engine', 'new_asset']).optional(),
  spark: z.string(),
  unfair_advantage: z.string().default(''),
  test_48h: z.string().default(''),
  followup_prompt: z.string().optional(),
  provider: z.string().optional(),
  model: z.string().optional(),
});

export const verdictDetailSchema = z.object({
  verdict: urlVerdictCodeSchema,
  impact_score: z.number(),
  effort_level: z.enum(['low', 'medium', 'high']),
  matched_assets: z
    .array(z.object({ slug: z.string(), reason: z.string() }))
    .default([]),
  executive_summary: z.string(),
  key_facts_from_source: z.array(z.string()).default([]),
  why_it_matters: z.string().default(''),
  risks_or_noise: z.string().default(''),
  next_steps: z.array(z.string()).default([]),
  alter_ego: alterEgoSparkSchema.nullable().optional(),
});

export const criticDetailSchema = z.object({
  agrees_with_verdict: z.boolean(),
  adjusted_impact_score: z.number(),
  challenge_summary: z.string(),
  hidden_costs_or_risks: z.array(z.string()).default([]),
  hype_warnings: z.array(z.string()).default([]),
});

export const urlAnalysisSchema = z.object({
  id: z.string().uuid(),
  job_id: z.string().uuid().nullable(),
  url: z.string(),
  canonical_url: z.string(),
  source_type: z.enum(['github', 'youtube', 'tiktok', 'web', 'pdf']),
  submitted_via: z.enum(['web', 'telegram', 'api']),
  user_note: z.string(),
  status: z.enum(['queued', 'extracting', 'analyzing', 'completed', 'failed']),
  title: z.string(),
  extraction_quality: z.enum(['full', 'partial', 'metadata_only']),
  extraction_method: z.string(),
  extracted_excerpt: z.string(),
  verdict: urlVerdictCodeSchema.nullable(),
  impact_score: z.number().nullable(),
  effort_level: z.enum(['low', 'medium', 'high']).nullable(),
  matched_asset_slugs: z.array(z.string()),
  verdict_json: verdictDetailSchema.nullable(),
  critic_json: criticDetailSchema.nullable(),
  llm_provider: z.string().nullable(),
  llm_model: z.string().nullable(),
  critic_provider: z.string().nullable(),
  critic_model: z.string().nullable(),
  cost_usd: z.coerce.number(),
  error_message: z.string().nullable(),
  owner_feedback: z.enum(['approved', 'corrected', 'dismissed']).nullable(),
  owner_feedback_note: z.string(),
  promoted_to_eval_case_id: z.string().uuid().nullable(),
  eval_case_is_active: z.boolean().nullable().optional(),
  backlog_item_id: z.string().uuid().nullable().optional(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type UrlVerdictCode = z.infer<typeof urlVerdictCodeSchema>;
export type UrlAnalysis = z.infer<typeof urlAnalysisSchema>;

export const radarSourceKindSchema = z.enum(['rss', 'github_releases', 'newsletter']);
export const radarRelevanceSchema = z.enum(['critical', 'high', 'medium', 'noise']);
export const radarActionSchema = z.enum([
  'NEW_SKILL_VENOM',
  'IMPROVE_EXISTING',
  'NEW_PRODUCT_IDEA',
  'WATCHLIST',
  'IGNORE',
]);

export const radarSourceSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  kind: radarSourceKindSchema,
  url_or_sender: z.string(),
  poll_interval_minutes: z.number(),
  default_tags: z.array(z.string()),
  is_active: z.boolean(),
  last_polled_at: z.string().nullable(),
  last_error: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const radarItemSchema = z.object({
  id: z.string().uuid(),
  source_id: z.string().uuid().nullable(),
  source_name: z.string(),
  source_kind: radarSourceKindSchema,
  canonical_url: z.string(),
  content_hash: z.string(),
  title: z.string(),
  raw_excerpt: z.string(),
  triage_status: z.enum(['pending', 'triaged', 'duplicate', 'dismissed', 'failed']),
  duplicate_of_id: z.string().uuid().nullable(),
  relevance: radarRelevanceSchema.nullable(),
  relevance_score: z.number().nullable(),
  recommended_action: radarActionSchema.nullable(),
  matched_asset_slugs: z.array(z.string()),
  summary_es: z.string(),
  why_it_matters: z.string(),
  llm_provider: z.string().nullable(),
  llm_model: z.string().nullable(),
  cost_usd: z.coerce.number(),
  alerted_via_telegram_at: z.string().nullable(),
  promoted_analysis_id: z.string().uuid().nullable(),
  published_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const radarBriefingSchema = z.object({
  id: z.string().uuid(),
  period_start: z.string(),
  period_end: z.string(),
  title: z.string(),
  summary_md: z.string(),
  items_count: z.number(),
  critical_count: z.number(),
  high_count: z.number(),
  llm_provider: z.string().nullable(),
  llm_model: z.string().nullable(),
  cost_usd: z.coerce.number(),
  sent_via_telegram_at: z.string().nullable(),
  created_at: z.string(),
});

export const memoryBackupSnapshotSchema = z.object({
  exportedAt: z.string(),
  schemaVersion: z.string(),
  counts: z.object({
    assets: z.number(),
    contextBlocks: z.number(),
    memoryEdges: z.number(),
    lessons: z.number(),
    evalCases: z.number(),
    radarSources: z.number().optional(),
    backlogItems: z.number().optional(),
  }),
  data: z.record(z.array(z.unknown())),
});

export const backlogKindSchema = z.enum([
  'new_skill_venom',
  'improve_asset',
  'new_product_idea',
  'security_hardening',
  'research',
]);

export const backlogStatusSchema = z.enum([
  'proposed',
  'approved',
  'in_progress',
  'pr_ready',
  'done',
  'dismissed',
]);

export const backlogItemSchema = z.object({
  id: z.string().uuid(),
  asset_id: z.string().uuid().nullable(),
  title: z.string(),
  kind: backlogKindSchema,
  status: backlogStatusSchema,
  priority_score: z.number(),
  effort_level: z.enum(['low', 'medium', 'high']),
  summary_md: z.string(),
  venom_spec_md: z.string(),
  source_type: z.enum(['radar_item', 'url_analysis', 'manual']),
  source_radar_item_id: z.string().uuid().nullable(),
  source_analysis_id: z.string().uuid().nullable(),
  source_url: z.string().nullable(),
  pr_url: z.string().nullable(),
  owner_notes: z.string(),
  decided_at: z.string().nullable(),
  completed_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type RadarSource = z.infer<typeof radarSourceSchema>;
export type RadarItem = z.infer<typeof radarItemSchema>;
export type RadarBriefing = z.infer<typeof radarBriefingSchema>;
export type RadarRelevance = z.infer<typeof radarRelevanceSchema>;
export type RadarRecommendedAction = z.infer<typeof radarActionSchema>;
export type MemoryBackupSnapshot = z.infer<typeof memoryBackupSnapshotSchema>;
export type BacklogItemKind = z.infer<typeof backlogKindSchema>;
export type BacklogItemStatus = z.infer<typeof backlogStatusSchema>;
export type BacklogItem = z.infer<typeof backlogItemSchema>;

export const clientLeadStatusSchema = z.enum(['pending', 'contacted', 'approved', 'rejected']);
export const clientProjectStatusSchema = z.enum(['onboarding', 'active', 'paused', 'archived']);

export const clientLeadSchema = z.object({
  id: z.string().uuid(),
  full_name: z.string(),
  email: z.string(),
  company_or_project: z.string(),
  tech_stack: z.string(),
  message: z.string(),
  brief_md: z.string().default(''),
  status: clientLeadStatusSchema,
  owner_notes: z.string(),
  converted_project_id: z.string().uuid().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const clientMemberSchema = z.object({
  id: z.string().uuid(),
  project_id: z.string().uuid(),
  user_id: z.string().uuid(),
  member_role: z.enum(['client_admin', 'viewer']),
  email: z.string(),
  invited: z.boolean().optional(),
  created_at: z.string(),
});

export const clientProjectSchema = z.object({
  id: z.string().uuid(),
  slug: z.string(),
  name: z.string(),
  client_company: z.string(),
  service_name: z.string(),
  status: clientProjectStatusSchema,
  venom_version: z.string(),
  summary: z.string(),
  control_panel_url: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const adminClientProjectSchema = clientProjectSchema.extend({
  members: z.array(clientMemberSchema).default([]),
});

export type ClientLead = z.infer<typeof clientLeadSchema>;
export type ClientLeadStatus = z.infer<typeof clientLeadStatusSchema>;
export type ClientProject = z.infer<typeof clientProjectSchema>;
export type AdminClientProject = z.infer<typeof adminClientProjectSchema>;
export type ClientProjectStatus = z.infer<typeof clientProjectStatusSchema>;
export type ClientMember = z.infer<typeof clientMemberSchema>;
