import { z } from 'zod';
import { createBrowserSupabaseClient } from '../supabase/client';
import {
  assetSchema,
  brainJobSchema,
  contextBlockSchema,
  contextPackSchema,
  deepHealthSchema,
  lessonSchema,
  urlAnalysisSchema,
  type Asset,
  type BrainJob,
  type BrainLesson,
  type ContextBlock,
  type ContextPack,
  type DeepHealth,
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
  const response = await fetch(`${getBrainBaseUrl()}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(init?.headers ?? {}),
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
    payload: Partial<Pick<Asset, 'name' | 'status' | 'priority' | 'summary' | 'strategic_goals' | 'constraints' | 'tech_stack'>>,
  ): Promise<Asset> =>
    brainRequest(`/api/v1/assets/${encodeURIComponent(slug)}`, assetSchema, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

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
};
