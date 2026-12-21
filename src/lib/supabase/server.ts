import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';

interface CookieToSet {
  name: string;
  value: string;
  options?: CookieOptions;
}

export async function createServerSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY');
  }

  const cookieStore = await cookies();
  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: CookieToSet[]) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Component read-only cookie store; middleware refreshes tokens
        }
      },
    },
  });
}

export interface AuthenticatedSessionInfo {
  userId: string;
  email: string;
  role: 'owner' | 'client';
}

export interface OwnerSessionInfo extends AuthenticatedSessionInfo {
  role: 'owner';
}

export async function getAuthenticatedSession(): Promise<AuthenticatedSessionInfo | null> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, email, role')
    .eq('id', user.id)
    .maybeSingle<{ id: string; email: string; role: string }>();

  if (!profile) {
    return null;
  }

  return {
    userId: profile.id,
    email: profile.email,
    role: profile.role === 'owner' ? 'owner' : 'client',
  };
}

export async function getOwnerSession(): Promise<OwnerSessionInfo | null> {
  const session = await getAuthenticatedSession();
  if (!session || session.role !== 'owner') {
    return null;
  }
  return { ...session, role: 'owner' };
}
