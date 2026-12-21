import { z } from 'zod';
import { createBrowserSupabaseClient } from '../supabase/client';
import {
  assetGitSyncResultSchema,
  assetSchema,
  backlogItemSchema,
  brainJobSchema,
  contextBlockSchema,
  contextPackSchema,
  deepHealthSchema,
  lessonSchema,
  memoryBackupSnapshotSchema,
  radarBriefingSchema,
  radarItemSchema,
  radarSourceSchema,
  urlAnalysisSchema,
  type Asset,
  type AssetGitSyncResult,
  type BacklogItem,
  type BacklogItemKind,
  type BacklogItemStatus,
  type BrainJob,
  type BrainLesson,
  type ContextBlock,
  type ContextPack,
  type DeepHealth,
  type MemoryBackupSnapshot,
  type RadarBriefing,
  type RadarItem,
  type RadarRelevance,
  type RadarSource,
  type UrlAnalysis,
  type UrlVerdictCode,
} from './brain.schemas';

function getBrainBaseUrl(): string {
  const base = process.env.NEXT_PUBLIC_BRAIN_API_URL ?? 'http://localhost:4000';
  return base.replace(/\/+$/, '');
}

async function getAccessToken(): Promise<string> {
  const supabase = createBrowserSupabaseClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.access_token) {
    throw new Error('Sesión no autenticada');
  }
  return session.access_token;
}

async function brainRequest<TSchema extends z.ZodTypeAny>(
  path: string,
  schema: TSchema,
  init?: RequestInit,
): Promise<z.infer<TSchema>> {
  const token = await getAccessToken();
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    ...(init?.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
  };

  const response = await fetch(`${getBrainBaseUrl()}${path}`, {
    ...init,
    headers: {
      ...headers,
      ...(init?.headers as Record<string, string> | undefined),
    },
  });

  const envelope = (await response.json()) as {
    ok: boolean;
    data?: unknown;
    error?: { message?: string };
  };

  if (!response.ok || !envelope.ok) {
    throw new Error(envelope.error?.message ?? `Brain API error (${response.status})`);
  }

  return schema.parse(envelope.data);
}

export const brainApi = {
  getDeepHealth: (): Promise<DeepHealth> =>
    brainRequest('/api/v1/health/deep', deepHealthSchema),

  listAssets: (): Promise<Asset[]> =>
    brainRequest('/api/v1/assets', z.array(assetSchema)),

  getAsset: (slug: string): Promise<Asset> =>
    brainRequest(`/api/v1/assets/${encodeURIComponent(slug)}`, assetSchema),

  createAsset: (payload: {
    slug: string;
    name: string;
    kind: Asset['kind'];
    priority: number;
    summary: string;
    tech_stack: string[];
  }): Promise<Asset> =>
    brainRequest('/api/v1/assets', assetSchema, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateAsset: (
    slug: string,
    payload: Partial<
      Pick<
        Asset,
        | 'name'
        | 'status'
        | 'priority'
        | 'summary'
        | 'strategic_goals'
        | 'constraints'
        | 'tech_stack'
        | 'repo_refs'
      >
    >,
  ): Promise<Asset> =>
    brainRequest(`/api/v1/assets/${encodeURIComponent(slug)}`, assetSchema, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  syncAssetGit: (slug: string): Promise<AssetGitSyncResult> =>
    brainRequest(
      `/api/v1/assets/${encodeURIComponent(slug)}/sync-git`,
      assetGitSyncResultSchema,
      { method: 'POST', body: JSON.stringify({}) },
    ),

  listContextBlocks: (assetId: string): Promise<ContextBlock[]> =>
    brainRequest(
      `/api/v1/memory/blocks?assetId=${encodeURIComponent(assetId)}`,
      z.array(contextBlockSchema),
    ),

  createContextBlock: (payload: {
    asset_id: string;
    category: ContextBlock['category'];
    memory_tier: ContextBlock['memory_tier'];
    sensitivity: ContextBlock['sensitivity'];
    title: string;
    content_md: string;
  }): Promise<ContextBlock> =>
    brainRequest('/api/v1/memory/blocks', contextBlockSchema, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteContextBlock: (id: string): Promise<{ deleted: true; id: string }> =>
    brainRequest(
      `/api/v1/memory/blocks/${encodeURIComponent(id)}`,
      z.object({ deleted: z.literal(true), id: z.string() }),
      { method: 'DELETE' },
    ),

  listLessons: (assetId?: string): Promise<BrainLesson[]> => {
    const query = assetId ? `?assetId=${encodeURIComponent(assetId)}` : '';
    return brainRequest(`/api/v1/memory/lessons${query}`, z.array(lessonSchema));
  },

  createLesson: (payload: {
    scope: BrainLesson['scope'];
    asset_id?: string | null;
    title: string;
    rule_md: string;
    sensitivity: BrainLesson['sensitivity'];
  }): Promise<BrainLesson> =>
    brainRequest('/api/v1/memory/lessons', lessonSchema, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  incrementLessonOccurrence: (id: string): Promise<BrainLesson> =>
    brainRequest(`/api/v1/memory/lessons/${encodeURIComponent(id)}/occur`, lessonSchema, {
      method: 'POST',
      body: JSON.stringify({}),
    }),

  previewContextPack: (opts: {
    assetSlug?: string;
    allowPrivateData: boolean;
    maxTokens?: number;
  }): Promise<ContextPack> => {
    const params = new URLSearchParams();
    if (opts.assetSlug) params.set('assetSlug', opts.assetSlug);
    params.set('allowPrivateData', String(opts.allowPrivateData));
    params.set('maxTokens', String(opts.maxTokens ?? 2500));
    return brainRequest(`/api/v1/memory/context-pack?${params.toString()}`, contextPackSchema);
  },

  listJobs: (limit = 30): Promise<BrainJob[]> =>
    brainRequest(`/api/v1/jobs?limit=${limit}`, z.array(brainJobSchema)),

  enqueuePingJob: (message = 'ping-from-labs-web'): Promise<BrainJob> =>
    brainRequest('/api/v1/jobs/ping', brainJobSchema, {
      method: 'POST',
      body: JSON.stringify({ message }),
    }),

  listAnalyses: (opts?: { verdict?: UrlVerdictCode; limit?: number }): Promise<UrlAnalysis[]> => {
    const params = new URLSearchParams();
    params.set('limit', String(opts?.limit ?? 40));
    if (opts?.verdict) params.set('verdict', opts.verdict);
    return brainRequest(`/api/v1/analyzer?${params.toString()}`, z.array(urlAnalysisSchema));
  },

  getAnalysis: (id: string): Promise<UrlAnalysis> =>
    brainRequest(`/api/v1/analyzer/${encodeURIComponent(id)}`, urlAnalysisSchema),

  submitAnalysis: (payload: { url: string; user_note?: string }): Promise<UrlAnalysis> =>
    brainRequest('/api/v1/analyzer/submit', urlAnalysisSchema, {
      method: 'POST',
      body: JSON.stringify({
        url: payload.url,
        user_note: payload.user_note ?? '',
        submitted_via: 'web',
      }),
    }),

  submitAnalysisFeedback: (
    id: string,
    payload: {
      feedback: 'approved' | 'corrected' | 'dismissed';
      note?: string;
      corrected_verdict?: UrlVerdictCode;
    },
  ): Promise<{ analysis: UrlAnalysis; createdLessonId: string | null }> =>
    brainRequest(
      `/api/v1/analyzer/${encodeURIComponent(id)}/feedback`,
      z.object({
        analysis: urlAnalysisSchema,
        createdLessonId: z.string().uuid().nullable(),
      }),
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    ),

  promoteAnalysisToEval: (
    id: string,
    payload?: { expected_verdict?: UrlVerdictCode; notes?: string },
  ): Promise<{ analysis: UrlAnalysis; evalCaseId: string }> =>
    brainRequest(
      `/api/v1/analyzer/${encodeURIComponent(id)}/promote-eval`,
      z.object({
        analysis: urlAnalysisSchema,
        evalCaseId: z.string().uuid(),
      }),
      {
        method: 'POST',
        body: JSON.stringify(payload ?? {}),
      },
    ),

  getMemoryBackupSnapshot: (): Promise<MemoryBackupSnapshot> =>
    brainRequest('/api/v1/memory/backup-snapshot', memoryBackupSnapshotSchema),

  listRadarSources: (): Promise<RadarSource[]> =>
    brainRequest('/api/v1/radar/sources', z.array(radarSourceSchema)),

  createRadarSource: (payload: {
    name: string;
    kind: RadarSource['kind'];
    url_or_sender: string;
    poll_interval_minutes?: number;
    default_tags?: string[];
  }): Promise<RadarSource> =>
    brainRequest('/api/v1/radar/sources', radarSourceSchema, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateRadarSource: (
    id: string,
    payload: Partial<
      Pick<RadarSource, 'name' | 'url_or_sender' | 'poll_interval_minutes' | 'is_active'>
    >,
  ): Promise<RadarSource> =>
    brainRequest(`/api/v1/radar/sources/${encodeURIComponent(id)}`, radarSourceSchema, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteRadarSource: (id: string): Promise<{ deleted: true; id: string }> =>
    brainRequest(
      `/api/v1/radar/sources/${encodeURIComponent(id)}`,
      z.object({ deleted: z.literal(true), id: z.string() }),
      { method: 'DELETE' },
    ),

  pollRadarNow: (): Promise<{ enqueued: number }> =>
    brainRequest('/api/v1/radar/poll-now', z.object({ enqueued: z.number() }), {
      method: 'POST',
      body: JSON.stringify({}),
    }),

  listRadarItems: (opts?: {
    relevance?: RadarRelevance;
    includeNoise?: boolean;
    limit?: number;
  }): Promise<RadarItem[]> => {
    const params = new URLSearchParams();
    params.set('limit', String(opts?.limit ?? 40));
    if (opts?.relevance) params.set('relevance', opts.relevance);
    if (opts?.includeNoise) params.set('includeNoise', 'true');
    return brainRequest(`/api/v1/radar/items?${params.toString()}`, z.array(radarItemSchema));
  },

  promoteRadarItem: (id: string): Promise<{ item: RadarItem; analysisId: string }> =>
    brainRequest(
      `/api/v1/radar/items/${encodeURIComponent(id)}/promote`,
      z.object({ item: radarItemSchema, analysisId: z.string().uuid() }),
      { method: 'POST', body: JSON.stringify({}) },
    ),

  dismissRadarItem: (id: string): Promise<RadarItem> =>
    brainRequest(`/api/v1/radar/items/${encodeURIComponent(id)}/dismiss`, radarItemSchema, {
      method: 'POST',
      body: JSON.stringify({}),
    }),

  listRadarBriefings: (): Promise<RadarBriefing[]> =>
    brainRequest('/api/v1/radar/briefings', z.array(radarBriefingSchema)),

  generateRadarBriefing: (): Promise<RadarBriefing> =>
    brainRequest('/api/v1/radar/briefings/generate', radarBriefingSchema, {
      method: 'POST',
      body: JSON.stringify({}),
    }),

  simulateRadarEmail: (payload: {
    from: string;
    subject: string;
    text: string;
    url?: string;
  }): Promise<{ deduplicated: boolean; item: RadarItem | null }> =>
    brainRequest(
      '/api/v1/radar/simulate-email',
      z.object({ deduplicated: z.boolean(), item: radarItemSchema.nullable() }),
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    ),

  listBacklogItems: (opts?: {
    status?: BacklogItemStatus;
    assetId?: string;
    limit?: number;
  }): Promise<BacklogItem[]> => {
    const params = new URLSearchParams();
    params.set('limit', String(opts?.limit ?? 120));
    if (opts?.status) params.set('status', opts.status);
    if (opts?.assetId) params.set('assetId', opts.assetId);
    return brainRequest(`/api/v1/backlog?${params.toString()}`, z.array(backlogItemSchema));
  },

  createBacklogItem: (payload: {
    title: string;
    asset_id?: string | null;
    kind: BacklogItemKind;
    priority_score: number;
    effort_level: BacklogItem['effort_level'];
    summary_md?: string;
    source_url?: string | null;
  }): Promise<BacklogItem> =>
    brainRequest('/api/v1/backlog', backlogItemSchema, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  promoteAnalysisToBacklog: (
    analysisId: string,
  ): Promise<{ item: BacklogItem; alreadyExisted: boolean }> =>
    brainRequest(
      `/api/v1/backlog/from-analysis/${encodeURIComponent(analysisId)}`,
      z.object({ item: backlogItemSchema, alreadyExisted: z.boolean() }),
      { method: 'POST', body: JSON.stringify({}) },
    ),

  promoteRadarToBacklog: (
    radarItemId: string,
  ): Promise<{ item: BacklogItem; alreadyExisted: boolean }> =>
    brainRequest(
      `/api/v1/backlog/from-radar/${encodeURIComponent(radarItemId)}`,
      z.object({ item: backlogItemSchema, alreadyExisted: z.boolean() }),
      { method: 'POST', body: JSON.stringify({}) },
    ),

  updateBacklogItem: (
    id: string,
    payload: {
      status?: BacklogItemStatus;
      priority_score?: number;
      effort_level?: BacklogItem['effort_level'];
      summary_md?: string;
      venom_spec_md?: string;
      pr_url?: string | null;
      owner_notes?: string;
      save_as_lesson?: boolean;
      lesson_title?: string;
    },
  ): Promise<{ item: BacklogItem; createdLessonId: string | null }> =>
    brainRequest(
      `/api/v1/backlog/${encodeURIComponent(id)}`,
      z.object({
        item: backlogItemSchema,
        createdLessonId: z.string().uuid().nullable(),
      }),
      { method: 'PATCH', body: JSON.stringify(payload) },
    ),

  generateBacklogVenomSpec: (id: string): Promise<BacklogItem> =>
    brainRequest(`/api/v1/backlog/${encodeURIComponent(id)}/generate-spec`, backlogItemSchema, {
      method: 'POST',
      body: JSON.stringify({}),
    }),

  deleteBacklogItem: (id: string): Promise<{ deleted: true; id: string }> =>
    brainRequest(
      `/api/v1/backlog/${encodeURIComponent(id)}`,
      z.object({ deleted: z.literal(true), id: z.string() }),
      { method: 'DELETE' },
    ),
};
