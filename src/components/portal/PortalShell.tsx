/**
 * @file PortalShell.tsx
 * @module portal
 * @tags @tag:ui:modal @tag:flow:client-portal @tag:data:profiles
 * @summary Shell privado aislado del Portal de Clientes Venom (sin exposición de /brain ni motor interno).
 */
'use client';

import { ArrowLeft, Globe, LogOut } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { EspadaWorksLogo } from '@/components/ui/EspadaWorksLogo';
import { ThemeToggleButton } from '@/components/ui/ThemeToggleButton';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';

interface PortalShellProps {
  userEmail: string;
  role: 'owner' | 'client';
  children: ReactNode;
}

export function PortalShell({ userEmail, role, children }: PortalShellProps) {
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createBrowserSupabaseClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <header className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3 sm:px-6 sm:py-3.5">
          <Link href="/portal" className="flex items-center gap-2.5 font-semibold">
            <EspadaWorksLogo className="h-8 w-8" />
            <div className="leading-tight">
              <div className="text-sm">Venom · Panel de Control</div>
              <div className="font-mono text-[11px] text-fg-muted">EspadaWorks</div>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-fg-muted hover:bg-surface-muted hover:text-fg"
            >
              <Globe className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Web</span>
            </Link>
            {role === 'owner' && (
              <Link
                href="/brain/clients"
                className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-fg-muted hover:bg-surface-muted hover:text-fg"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Labs Brain
              </Link>
            )}
            <span className="hidden font-mono text-xs text-fg-muted sm:inline">{userEmail}</span>
            <ThemeToggleButton />
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-fg-muted hover:bg-surface-muted hover:text-fg"
            >
              <LogOut className="h-3.5 w-3.5" />
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6">{children}</main>
    </div>
  );
}
