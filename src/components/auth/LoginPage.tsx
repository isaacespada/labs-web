/**
 * @file LoginPage.tsx
 * @module auth
 * @tags @tag:ui:screen @tag:flow:auth @tag:data:profiles
 * @summary Acceso y registro de clientes (rol client por trigger) y acceso owner con Supabase Auth.
 */
'use client';

import { Lock, UserPlus } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import { ThemeToggleButton } from '@/components/ui/ThemeToggleButton';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';

export function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const explicitNext = searchParams.get('next');
  const unauthorized = searchParams.get('error') === 'forbidden';

  const [mode, setMode] = useState<'login' | 'signup'>(
    searchParams.get('mode') === 'signup' ? 'signup' : 'login',
  );
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(
    unauthorized ? 'Tu cuenta no tiene rol owner autorizado para acceder a Labs Brain.' : null,
  );

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      const supabase = createBrowserSupabaseClient();

      if (mode === 'signup') {
        const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() },
          },
        });
        if (signUpErr) {
          setError(signUpErr.message);
          return;
        }
        if (signUpData.session) {
          router.push('/portal');
          router.refresh();
          return;
        }
        setNotice(
          'Cuenta creada. Revisa tu correo para confirmar el enlace de acceso y después inicia sesión.',
        );
        setMode('login');
        return;
      }

      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError) {
        setError(authError.message);
        return;
      }

      let destination = explicitNext || '/portal';
      if (authData.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', authData.user.id)
          .maybeSingle<{ role: string }>();
        const isOwner = profile?.role === 'owner';
        if (explicitNext) {
          destination = !isOwner && explicitNext.startsWith('/brain') ? '/portal' : explicitNext;
        } else {
          destination = isOwner ? '/brain' : '/portal';
        }
      }

      router.push(destination);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error inesperado al autenticar');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <div className="flex items-center justify-between px-6 py-4">
        <Link href="/" className="text-sm font-semibold">
          ← Isakespada Labs
        </Link>
        <ThemeToggleButton />
      </div>

      <div className="flex flex-1 items-center justify-center p-6">
        <SurfaceCard className="w-full max-w-md p-7">
          <div className="mb-5 flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-surface-muted text-fg">
              {mode === 'login' ? <Lock className="h-5 w-5" /> : <UserPlus className="h-5 w-5" />}
            </span>
            <div>
              <h1 className="text-lg font-semibold">
                {mode === 'login' ? 'Acceso al Portal' : 'Crear cuenta cliente'}
              </h1>
              <p className="text-xs text-fg-muted">
                {mode === 'login'
                  ? 'Sigue tus solicitudes y servicios contratados'
                  : 'Usa el mismo correo de tu solicitud para ver su estado'}
              </p>
            </div>
          </div>

          <div className="mb-5 grid grid-cols-2 gap-1 rounded-lg bg-surface-muted p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`rounded-md py-1.5 transition ${
                mode === 'login' ? 'bg-surface text-fg shadow-sm' : 'text-fg-muted hover:text-fg'
              }`}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError(null);
              }}
              className={`rounded-md py-1.5 transition ${
                mode === 'signup' ? 'bg-surface text-fg shadow-sm' : 'text-fg-muted hover:text-fg'
              }`}
            >
              Crear cuenta
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-600 dark:text-red-400">
              {error}
            </div>
          )}
          {notice && (
            <div className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-sm text-emerald-700 dark:text-emerald-400">
              {notice}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label htmlFor="fullName" className="mb-1.5 block text-xs font-medium text-fg-muted">
                  Nombre completo
                </label>
                <input
                  id="fullName"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-fg outline-none focus:border-accent"
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-fg-muted">
                Correo electrónico
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-fg outline-none focus:border-accent"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-xs font-medium text-fg-muted">
                Contraseña {mode === 'signup' ? '(mínimo 6 caracteres)' : ''}
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-fg outline-none focus:border-accent"
              />
            </div>

            <ActionButton type="submit" loading={loading} className="w-full">
              {mode === 'login' ? 'Entrar' : 'Crear cuenta y entrar'}
            </ActionButton>
          </form>
        </SurfaceCard>
      </div>
    </div>
  );
}
