/**
 * @file LoginPage.tsx
 * @module auth
 * @tags @tag:ui:screen @tag:flow:auth @tag:data:profiles
 * @summary Pantalla de inicio de sesión privado (solo owner) con Supabase Auth.
 */
'use client';

import { Lock } from 'lucide-react';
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
  const nextPath = searchParams.get('next') || '/brain';
  const unauthorized = searchParams.get('error') === 'forbidden';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    unauthorized ? 'Tu cuenta no tiene rol owner autorizado para acceder a Labs Brain.' : null,
  );

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError) {
        setError(authError.message);
        return;
      }
      router.push(nextPath);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error inesperado al iniciar sesión');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <div className="flex items-center justify-between px-6 py-4">
        <Link href="/" className="text-sm font-semibold">
          ← Isaac Espada Labs
        </Link>
        <ThemeToggleButton />
      </div>

      <div className="flex flex-1 items-center justify-center p-6">
        <SurfaceCard className="w-full max-w-md p-7">
          <div className="mb-6 flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-surface-muted text-fg">
              <Lock className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-lg font-semibold">Acceso privado</h1>
              <p className="text-xs text-fg-muted">Centro de mando de Labs Brain</p>
            </div>
          </div>

          {error && (
            <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-600 dark:text-red-400">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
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
                Contraseña
              </label>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-fg outline-none focus:border-accent"
              />
            </div>

            <ActionButton type="submit" loading={loading} className="w-full">
              Entrar a Labs Brain
            </ActionButton>
          </form>
        </SurfaceCard>
      </div>
    </div>
  );
}
