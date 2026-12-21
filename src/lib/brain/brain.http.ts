import type { z } from 'zod';
import { createBrowserSupabaseClient } from '../supabase/client';

export function getBrainBaseUrl(): string {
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

export async function brainRequest<TSchema extends z.ZodTypeAny>(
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
