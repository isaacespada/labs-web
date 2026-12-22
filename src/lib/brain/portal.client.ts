import { z } from 'zod';
import { brainRequest } from './brain.http';
import {
  adminClientProjectSchema,
  clientLeadSchema,
  clientMemberSchema,
  clientProjectSchema,
  type AdminClientProject,
  type ClientLead,
  type ClientLeadStatus,
  type ClientMember,
  type ClientProject,
  type ClientProjectStatus,
} from './brain.schemas';

export const portalBrainClient = {
  submitPublicLead: (payload: {
    full_name: string;
    company_or_project: string;
    tech_stack: string;
    message: string;
    brief_md?: string;
  }): Promise<{ received: true; id: string }> =>
    brainRequest(
      '/api/v1/portal/leads',
      z.object({ received: z.literal(true), id: z.string() }),
      { method: 'POST', body: JSON.stringify(payload) },
    ),

  listMyPortalProjects: (): Promise<ClientProject[]> =>
    brainRequest('/api/v1/portal/my/projects', z.array(clientProjectSchema)),

  listMyPortalLeads: (): Promise<ClientLead[]> =>
    brainRequest('/api/v1/portal/my/leads', z.array(clientLeadSchema)),

  listPortalLeads: (): Promise<ClientLead[]> =>
    brainRequest('/api/v1/portal/admin/leads', z.array(clientLeadSchema)),

  updatePortalLead: (
    id: string,
    payload: { status?: ClientLeadStatus; owner_notes?: string },
  ): Promise<ClientLead> =>
    brainRequest(`/api/v1/portal/admin/leads/${encodeURIComponent(id)}`, clientLeadSchema, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  convertLeadToClient: (
    id: string,
  ): Promise<{ lead: ClientLead; project: ClientProject; alreadyConverted: boolean }> =>
    brainRequest(
      `/api/v1/portal/admin/leads/${encodeURIComponent(id)}/convert`,
      z.object({
        lead: clientLeadSchema,
        project: clientProjectSchema,
        alreadyConverted: z.boolean(),
      }),
      { method: 'POST', body: JSON.stringify({}) },
    ),

  listAdminClientProjects: (): Promise<AdminClientProject[]> =>
    brainRequest('/api/v1/portal/admin/projects', z.array(adminClientProjectSchema)),

  createAdminClientProject: (payload: {
    slug: string;
    name: string;
    client_company?: string;
    service_name?: string;
    status?: ClientProjectStatus;
    venom_version?: string;
    summary?: string;
    control_panel_url?: string | null;
  }): Promise<ClientProject> =>
    brainRequest('/api/v1/portal/admin/projects', clientProjectSchema, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateAdminClientProject: (
    slug: string,
    payload: Partial<
      Pick<
        ClientProject,
        | 'name'
        | 'client_company'
        | 'service_name'
        | 'status'
        | 'venom_version'
        | 'summary'
        | 'control_panel_url'
      >
    >,
  ): Promise<ClientProject> =>
    brainRequest(
      `/api/v1/portal/admin/projects/${encodeURIComponent(slug)}`,
      clientProjectSchema,
      { method: 'PATCH', body: JSON.stringify(payload) },
    ),

  deleteAdminClientProject: (slug: string): Promise<{ deleted: true; slug: string }> =>
    brainRequest(
      `/api/v1/portal/admin/projects/${encodeURIComponent(slug)}`,
      z.object({ deleted: z.literal(true), slug: z.string() }),
      { method: 'DELETE' },
    ),

  addClientProjectMember: (
    slug: string,
    payload: { email: string; member_role?: 'client_admin' | 'viewer' },
  ): Promise<ClientMember> =>
    brainRequest(
      `/api/v1/portal/admin/projects/${encodeURIComponent(slug)}/members`,
      clientMemberSchema,
      { method: 'POST', body: JSON.stringify(payload) },
    ),

  removeClientProjectMember: (memberId: string): Promise<{ deleted: true; id: string }> =>
    brainRequest(
      `/api/v1/portal/admin/members/${encodeURIComponent(memberId)}`,
      z.object({ deleted: z.literal(true), id: z.string() }),
      { method: 'DELETE' },
    ),
};
