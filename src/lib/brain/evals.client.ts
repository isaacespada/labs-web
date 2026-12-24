import { z } from 'zod';
import { brainRequest } from './brain.http';
import { urlVerdictCodeSchema, type UrlVerdictCode } from './brain.schemas';

const latestRunSummarySchema = z.object({
  id: z.string().uuid(),
  provider: z.string(),
  model: z.string(),
  passed: z.boolean(),
  score: z.coerce.number(),
  latency_ms: z.number().nullable(),
  cost_usd: z.coerce.number(),
  created_at: z.string(),
  model_reason: z.string(),
  actual_verdict: z.string().nullable(),
  asset_matched: z.boolean().nullable().optional(),
  expected_assets: z.array(z.string()).optional(),
  actual_assets: z.array(z.string()).optional(),
});

export const evalCaseSchema = z.object({
  id: z.string().uuid(),
  suite: z.enum(['url_verdict', 'radar_triage', 'context_pack', 'other']),
  name: z.string(),
  input_payload: z.record(z.unknown()),
  expected_verdict: z.record(z.unknown()),
  notes: z.string(),
  is_active: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
  is_stale: z.boolean().optional(),
  latest_run: latestRunSummarySchema.nullable().optional(),
});

export const testableModelSchema = z.object({
  provider: z.enum(['gemini', 'groq', 'openrouter', 'deepseek', 'cloudflare_ai', 'ollama']),
  model: z.string(),
  is_free_tier: z.boolean(),
  priority: z.number(),
  output_cost_per_1m_usd: z.coerce.number(),
  key_configured: z.boolean(),
});

export const evalRunRowSchema = z.object({
  id: z.string().uuid(),
  case_id: z.string().uuid(),
  case_name: z.string(),
  provider: z.string(),
  model: z.string(),
  prompt_version: z.string(),
  passed: z.boolean(),
  score: z.coerce.number(),
  output_json: z.record(z.unknown()),
  latency_ms: z.number().nullable(),
  cost_usd: z.coerce.number(),
  created_at: z.string(),
});

export const evalCaseExecutionItemSchema = z.object({
  caseId: z.string().uuid(),
  caseName: z.string(),
  runId: z.string().uuid().nullable(),
  passed: z.boolean(),
  score: z.coerce.number(),
  verdictMatched: z.boolean(),
  assetMatched: z.boolean().optional(),
  expectedVerdict: urlVerdictCodeSchema,
  actualVerdict: urlVerdictCodeSchema.nullable(),
  expectedAssets: z.array(z.string()),
  actualAssets: z.array(z.string()),
  actualImpactScore: z.number().nullable(),
  modelReason: z.string(),
  provider: z.string(),
  model: z.string(),
  latencyMs: z.number(),
  costUsd: z.coerce.number(),
  error: z.string().nullable(),
});

export const evalSuiteRunSummarySchema = z.object({
  runBatchId: z.string(),
  promptVersion: z.string(),
  tier: z.enum(['C', 'B', 'A']),
  targetModel: z.string().nullable(),
  total: z.number(),
  passed: z.number(),
  failed: z.number(),
  passRate: z.coerce.number(),
  avgScore: z.coerce.number(),
  avgLatencyMs: z.number(),
  totalCostUsd: z.coerce.number(),
  provider: z.string(),
  model: z.string(),
  truncatedByTimeBudget: z.boolean().optional(),
  remainingCases: z.number().optional(),
  results: z.array(evalCaseExecutionItemSchema),
});

export type EvalCase = z.infer<typeof evalCaseSchema>;
export type TestableModel = z.infer<typeof testableModelSchema>;
export type EvalRunRow = z.infer<typeof evalRunRowSchema>;
export type EvalSuiteRunSummary = z.infer<typeof evalSuiteRunSummarySchema>;

export const evalsApi = {
  listCases: (includeInactive = true): Promise<EvalCase[]> =>
    brainRequest(
      `/api/v1/evals/cases?includeInactive=${includeInactive ? 'true' : 'false'}`,
      z.array(evalCaseSchema),
    ),

  listTestableModels: (): Promise<TestableModel[]> =>
    brainRequest('/api/v1/evals/models', z.array(testableModelSchema)),

  listRuns: (limit = 30): Promise<EvalRunRow[]> =>
    brainRequest(`/api/v1/evals/runs?limit=${limit}`, z.array(evalRunRowSchema)),

  updateCase: (
    id: string,
    payload: {
      name?: string;
      expected_verdict?: UrlVerdictCode;
      matched_asset_slugs?: string[];
      notes?: string;
      is_active?: boolean;
    },
  ): Promise<EvalCase> =>
    brainRequest(`/api/v1/evals/cases/${encodeURIComponent(id)}`, evalCaseSchema, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteCase: (id: string): Promise<{ deleted: true; id: string }> =>
    brainRequest(
      `/api/v1/evals/cases/${encodeURIComponent(id)}`,
      z.object({ deleted: z.literal(true), id: z.string() }),
      { method: 'DELETE' },
    ),

  runSuite: (payload: {
    tier?: 'C' | 'B' | 'A';
    target_provider?: TestableModel['provider'];
    target_model?: string;
    case_ids?: string[];
  }): Promise<EvalSuiteRunSummary> =>
    brainRequest('/api/v1/evals/run', evalSuiteRunSummarySchema, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
