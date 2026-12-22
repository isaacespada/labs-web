import { z } from 'zod';
import { brainRequest, getBrainBaseUrl } from './brain.http';
import { clientLeadSchema, type ClientLead } from './brain.schemas';

export const presalesStatusSchema = z.enum(['draft', 'published', 'archived']);
export const presalesComplexitySchema = z.enum(['S', 'M', 'L', 'XL']);
export const presalesCurrencySchema = z.enum(['EUR', 'USD']);

export const presalesProposalSchema = z.object({
  id: z.string().uuid(),
  lead_id: z.string().uuid(),
  title: z.string(),
  status: presalesStatusSchema,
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
  }): Promise<PresalesProposal> =>
    brainRequest('/api/v1/presales/admin/proposals/estimate', presalesProposalSchema, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  generateFromUrl: (payload: {
    website_url: string;
    owner_note: string;
    budget_currency: PresalesCurrency;
    confidential_mode: boolean;
    auto_generate_mockup: boolean;
  }): Promise<{
    lead: ClientLead;
    proposal: PresalesProposal;
    extractionQuality: string;
    mockupWarning?: string;
  }> =>
    brainRequest(
      '/api/v1/presales/admin/proposals/from-url',
      z.object({
        lead: clientLeadSchema,
        proposal: presalesProposalSchema,
        extractionQuality: z.string(),
        mockupWarning: z.string().optional(),
      }),
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    ),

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

  generateMockup: (proposalId: string, designInstructions?: string): Promise<PresalesProposal> =>
    brainRequest(
      `/api/v1/presales/admin/proposals/${encodeURIComponent(proposalId)}/mockup`,
      presalesProposalSchema,
      {
        method: 'POST',
        body: JSON.stringify(
          designInstructions?.trim() ? { design_instructions: designInstructions.trim() } : {},
        ),
      },
    ),

  applyMockupHotfix: (proposalId: string, hotfixInstruction: string): Promise<PresalesProposal> =>
    brainRequest(
      `/api/v1/presales/admin/proposals/${encodeURIComponent(proposalId)}/mockup/hotfix`,
      presalesProposalSchema,
      {
        method: 'POST',
        body: JSON.stringify({ hotfix_instruction: hotfixInstruction.trim() }),
      },
    ),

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
