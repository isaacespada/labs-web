import { z } from 'zod';
import { brainRequest, getBrainBaseUrl } from './brain.http';
import { clientLeadSchema, type ClientLead } from './brain.schemas';

export const presalesStatusSchema = z.enum(['draft', 'published', 'archived']);
export const presalesComplexitySchema = z.enum(['S', 'M', 'L', 'XL']);
export const presalesCurrencySchema = z.enum(['EUR', 'USD']);
export const presalesQualityTierSchema = z.enum(['C', 'B', 'A', 'S']);

export const presalesProposalSchema = z.object({
  id: z.string().uuid(),
  lead_id: z.string().uuid(),
  title: z.string(),
  status: presalesStatusSchema,
  quality_tier: presalesQualityTierSchema.default('B'),
  confidential_mode: z.boolean(),
  source_brief_md: z.string(),
  source_website_url: z.string().nullable().default(null),
  share_token: z.string().nullable().default(null),
  complexity: presalesComplexitySchema,
  estimated_weeks_min: z.number(),
  estimated_weeks_max: z.number(),
  budget_currency: presalesCurrencySchema,
  budget_min: z.number().nullable(),
  budget_max: z.number().nullable(),
  show_budget_to_client: z.boolean(),
  estimation_md: z.string(),
  estimation_json: z.record(z.unknown()).nullable(),
  mockup_html: z.string(),
  owner_notes: z.string(),
  llm_provider: z.string().nullable(),
  llm_model: z.string().nullable(),
  cost_usd: z.coerce.number(),
  published_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const clientPresalesProposalSchema = z.object({
  id: z.string().uuid(),
  lead_id: z.string().uuid(),
  title: z.string(),
  status: presalesStatusSchema,
  source_website_url: z.string().nullable().default(null),
  complexity: presalesComplexitySchema,
  estimated_weeks_min: z.number(),
  estimated_weeks_max: z.number(),
  show_budget_to_client: z.boolean(),
  budget_currency: presalesCurrencySchema.nullable(),
  budget_min: z.number().nullable(),
  budget_max: z.number().nullable(),
  estimation_md: z.string(),
  estimation_json: z.record(z.unknown()).nullable(),
  mockup_html: z.string(),
  published_at: z.string().nullable(),
  updated_at: z.string(),
});

export type PresalesProposal = z.infer<typeof presalesProposalSchema>;
export type ClientPresalesProposal = z.infer<typeof clientPresalesProposalSchema>;
export type PresalesComplexity = z.infer<typeof presalesComplexitySchema>;
export type PresalesCurrency = z.infer<typeof presalesCurrencySchema>;
export type PresalesStatus = z.infer<typeof presalesStatusSchema>;
export type PresalesQualityTier = 'C' | 'B' | 'A';

export const presalesAsyncTaskSchema = z.object({
  taskId: z.string(),
  kind: z.enum(['from_url', 'from_instagram', 'mockup', 'hotfix']),
  proposalId: z.string().optional(),
  status: z.enum(['running', 'completed', 'failed', 'cancelled']),
  stage: z.string(),
  result: z.unknown().optional(),
  error: z.string().optional(),
});

export type PresalesAsyncTask = z.infer<typeof presalesAsyncTaskSchema>;

const fromUrlResultSchema = z.object({
  lead: clientLeadSchema,
  proposal: presalesProposalSchema,
  extractionQuality: z.string(),
  mockupWarning: z.string().optional(),
  extractionWarning: z.string().optional(),
  apifyStatus: z.string().optional(),
});

export interface PresalesInstagramScreenshot {
  data_base64: string;
  mime_type: 'image/jpeg' | 'image/png' | 'image/webp';
}

async function pollRawTask(
  taskId: string,
  onUpdate?: (task: PresalesAsyncTask) => void,
): Promise<PresalesAsyncTask> {
  const maxPolls = 150;
  for (let i = 0; i < maxPolls; i++) {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    const task = await brainRequest(
      `/api/v1/presales/admin/tasks/${encodeURIComponent(taskId)}`,
      presalesAsyncTaskSchema,
    );
    onUpdate?.(task);
    if (task.status !== 'running') {
      return task;
    }
  }
  throw new Error('La generación está tardando demasiado; pulsa Detener o Actualizar.');
}

async function pollPresalesTask<T>(
  taskId: string,
  resultSchema: z.ZodType<T, z.ZodTypeDef, unknown>,
  onUpdate?: (task: PresalesAsyncTask) => void,
): Promise<T> {
  const finalTask = await pollRawTask(taskId, onUpdate);
  if (finalTask.status === 'completed') {
    return resultSchema.parse(finalTask.result);
  }
  if (finalTask.status === 'cancelled') {
    throw new Error('Proceso detenido por el usuario.');
  }
  throw new Error(finalTask.error || 'Error ejecutando la tarea de pre-venta IA');
}

export const presalesApi = {
  listMyPublished: (): Promise<ClientPresalesProposal[]> =>
    brainRequest('/api/v1/presales/my', z.array(clientPresalesProposalSchema)),

  listAdminProposals: (leadId?: string): Promise<PresalesProposal[]> => {
    const qs = leadId ? `?leadId=${encodeURIComponent(leadId)}` : '';
    return brainRequest(`/api/v1/presales/admin/proposals${qs}`, z.array(presalesProposalSchema));
  },

  generateEstimation: (payload: {
    lead_id: string;
    source_brief_md: string;
    budget_currency: PresalesCurrency;
    confidential_mode: boolean;
    quality_tier?: PresalesQualityTier;
  }): Promise<PresalesProposal> =>
    brainRequest('/api/v1/presales/admin/proposals/estimate', presalesProposalSchema, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  listActiveTasks: (): Promise<PresalesAsyncTask[]> =>
    brainRequest('/api/v1/presales/admin/tasks/active', z.array(presalesAsyncTaskSchema)),

  getCapabilities: (): Promise<{ apifyConfigured: boolean }> =>
    brainRequest(
      '/api/v1/presales/admin/capabilities',
      z.object({ apifyConfigured: z.boolean() }),
    ),

  cancelTask: (taskId: string): Promise<PresalesAsyncTask> =>
    brainRequest(
      `/api/v1/presales/admin/tasks/${encodeURIComponent(taskId)}/cancel`,
      presalesAsyncTaskSchema,
      { method: 'POST', body: JSON.stringify({}) },
    ),

  waitForTaskStatus: (
    taskId: string,
    onUpdate?: (task: PresalesAsyncTask) => void,
  ): Promise<PresalesAsyncTask> => pollRawTask(taskId, onUpdate),

  generateFromUrl: async (
    payload: {
      website_url: string;
      owner_note: string;
      budget_currency: PresalesCurrency;
      confidential_mode: boolean;
      auto_generate_mockup: boolean;
      quality_tier?: PresalesQualityTier;
    },
    onUpdate?: (task: PresalesAsyncTask) => void,
  ): Promise<{
    lead: ClientLead;
    proposal: PresalesProposal;
    extractionQuality: string;
    mockupWarning?: string;
    extractionWarning?: string;
    apifyStatus?: string;
  }> => {
    const task = await brainRequest(
      '/api/v1/presales/admin/proposals/from-url-async',
      presalesAsyncTaskSchema,
      { method: 'POST', body: JSON.stringify(payload) },
    );
    onUpdate?.(task);
    return pollPresalesTask(task.taskId, fromUrlResultSchema, onUpdate);
  },

  generateFromInstagram: async (
    payload: {
      instagram_input: string;
      screenshots: PresalesInstagramScreenshot[];
      owner_note: string;
      budget_currency: PresalesCurrency;
      confidential_mode: boolean;
      auto_generate_mockup: boolean;
      quality_tier?: PresalesQualityTier;
    },
    onUpdate?: (task: PresalesAsyncTask) => void,
  ): Promise<{
    lead: ClientLead;
    proposal: PresalesProposal;
    extractionQuality: string;
    mockupWarning?: string;
    extractionWarning?: string;
    apifyStatus?: string;
  }> => {
    const task = await brainRequest(
      '/api/v1/presales/admin/proposals/from-instagram-async',
      presalesAsyncTaskSchema,
      { method: 'POST', body: JSON.stringify(payload) },
    );
    onUpdate?.(task);
    return pollPresalesTask(task.taskId, fromUrlResultSchema, onUpdate);
  },

  toggleShareLink: (proposalId: string, enabled: boolean): Promise<PresalesProposal> =>
    brainRequest(
      `/api/v1/presales/admin/proposals/${encodeURIComponent(proposalId)}/share`,
      presalesProposalSchema,
      {
        method: 'POST',
        body: JSON.stringify({ enabled }),
      },
    ),

  fetchPublicPreview: async (token: string): Promise<ClientPresalesProposal> => {
    const res = await fetch(
      `${getBrainBaseUrl()}/api/v1/presales/preview/${encodeURIComponent(token)}`,
      { cache: 'no-store' },
    );
    const envelope = (await res.json()) as {
      ok: boolean;
      data?: unknown;
      error?: { message?: string };
    };
    if (!res.ok || !envelope.ok) {
      throw new Error(envelope.error?.message ?? 'Presentación no disponible o revocada.');
    }
    return clientPresalesProposalSchema.parse(envelope.data);
  },

  generateMockup: async (
    proposalId: string,
    designInstructions?: string,
    onUpdate?: (task: PresalesAsyncTask) => void,
    qualityTier?: PresalesQualityTier,
  ): Promise<PresalesProposal> => {
    const body: Record<string, unknown> = {};
    if (designInstructions?.trim()) body.design_instructions = designInstructions.trim();
    if (qualityTier) body.quality_tier = qualityTier;
    const task = await brainRequest(
      `/api/v1/presales/admin/proposals/${encodeURIComponent(proposalId)}/mockup-async`,
      presalesAsyncTaskSchema,
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
    );
    onUpdate?.(task);
    return pollPresalesTask(task.taskId, presalesProposalSchema, onUpdate);
  },

  applyMockupHotfix: async (
    proposalId: string,
    hotfixInstruction: string,
    onUpdate?: (task: PresalesAsyncTask) => void,
    qualityTier?: PresalesQualityTier,
  ): Promise<PresalesProposal> => {
    const task = await brainRequest(
      `/api/v1/presales/admin/proposals/${encodeURIComponent(proposalId)}/mockup/hotfix-async`,
      presalesAsyncTaskSchema,
      {
        method: 'POST',
        body: JSON.stringify({
          hotfix_instruction: hotfixInstruction.trim(),
          ...(qualityTier ? { quality_tier: qualityTier } : {}),
        }),
      },
    );
    onUpdate?.(task);
    return pollPresalesTask(task.taskId, presalesProposalSchema, onUpdate);
  },

  updateProposal: (
    proposalId: string,
    patch: Partial<{
      title: string;
      status: PresalesStatus;
      confidential_mode: boolean;
      source_brief_md: string;
      complexity: PresalesComplexity;
      estimated_weeks_min: number;
      estimated_weeks_max: number;
      budget_currency: PresalesCurrency;
      budget_min: number | null;
      budget_max: number | null;
      show_budget_to_client: boolean;
      estimation_md: string;
      owner_notes: string;
    }>,
  ): Promise<PresalesProposal> =>
    brainRequest(
      `/api/v1/presales/admin/proposals/${encodeURIComponent(proposalId)}`,
      presalesProposalSchema,
      { method: 'PATCH', body: JSON.stringify(patch) },
    ),

  publishProposal: (proposalId: string): Promise<PresalesProposal> =>
    brainRequest(
      `/api/v1/presales/admin/proposals/${encodeURIComponent(proposalId)}/publish`,
      presalesProposalSchema,
      { method: 'POST', body: JSON.stringify({}) },
    ),

  deleteProposal: (proposalId: string): Promise<{ deleted: true; id: string }> =>
    brainRequest(
      `/api/v1/presales/admin/proposals/${encodeURIComponent(proposalId)}`,
      z.object({ deleted: z.literal(true), id: z.string() }),
      { method: 'DELETE' },
    ),
};
