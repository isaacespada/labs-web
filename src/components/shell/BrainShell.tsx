/**
 * @file BrainShell.tsx
 * @module shell
 * @tags @tag:ui:modal @tag:flow:brain-navigation @tag:data:profiles
 * @summary Shell privado de navegación para /brain con cambio de tema y cierre de sesión.
 */
'use client';

import {
  Activity,
  ClipboardList,
  Database,
  Inbox,
  ListChecks,
  LogOut,
  Mic,
  Phone,
  Radar,
  Sparkles,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { EspadaWorksLogo } from '@/components/ui/EspadaWorksLogo';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ThemeToggleButton } from '@/components/ui/ThemeToggleButton';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';

interface BrainShellProps {
  ownerEmail: string;
  children: ReactNode;
}

const activeNav = [
  { href: '/brain', label: 'Dashboard', icon: Activity },
  { href: '/brain/assistant', label: 'Voz / Asistente', icon: Mic },
  { href: '/brain/inbox', label: 'Inbox URLs', icon: Inbox },
  { href: '/brain/radar', label: 'Radar 24/7', icon: Radar },
  { href: '/brain/backlog', label: 'Backlog', icon: ClipboardList },
  { href: '/brain/clients', label: 'Clientes / Portal', icon: Users },
  { href: '/brain/presales', label: 'Pre-venta IA', icon: Sparkles },
  { href: '/brain/assets', label: 'Activos y Memoria', icon: Database },
  { href: '/brain/jobs', label: 'Cola de Jobs', icon: ListChecks },
];

const upcomingNav = [{ label: 'Teléfono Live', capa: 'Capa 5b', icon: Phone }];

export function BrainShell({ ownerEmail, children }: BrainShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createBrowserSupabaseClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <div className="flex min-h-screen bg-bg text-fg">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-surface p-4 md:flex">
        <Link href="/brain" className="mb-6 flex items-center gap-2.5 px-2 py-1 font-semibold">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-fg">
            <EspadaWorksLogo className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <div className="text-sm">EspadaWorks</div>
            <div className="font-mono text-[11px] text-fg-muted">Brain Control</div>
          </div>
        </Link>

        <nav className="flex-1 space-y-1">
          {activeNav.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === '/brain'
                ? pathname === '/brain'
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition',
                  isActive
                    ? 'bg-accent text-accent-fg'
                    : 'text-fg-muted hover:bg-surface-muted hover:text-fg',
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}

          <div className="pt-5">
            <div className="px-3 pb-2 font-mono text-[10px] uppercase tracking-wider text-fg-muted">
              Próximas Capas
            </div>
            {upcomingNav.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-fg-muted/60"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  <StatusBadge>{item.capa}</StatusBadge>
                </div>
              );
            })}
          </div>
        </nav>

        <div className="border-t border-border pt-4">
          <div className="truncate px-2 text-xs text-fg-muted" title={ownerEmail}>
            {ownerEmail}
          </div>
          <div className="mt-3 flex items-center justify-between px-1">
            <ThemeToggleButton />
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-fg-muted transition hover:bg-surface-muted hover:text-fg"
            >
              <LogOut className="h-3.5 w-3.5" />
              Salir
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-border bg-surface px-4 py-3 md:hidden">
          <Link href="/brain" className="flex items-center gap-2 font-semibold text-sm">
            <EspadaWorksLogo className="h-5 w-5" />
            EspadaWorks
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/brain/inbox" className="text-xs text-fg-muted hover:text-fg">
              Inbox
            </Link>
            <Link href="/brain/radar" className="text-xs text-fg-muted hover:text-fg">
              Radar
            </Link>
            <Link href="/brain/backlog" className="text-xs text-fg-muted hover:text-fg">
              Backlog
            </Link>
            <Link href="/brain/clients" className="text-xs text-fg-muted hover:text-fg">
              Clientes
            </Link>
            <Link href="/brain/assets" className="text-xs text-fg-muted hover:text-fg">
              Activos
            </Link>
            <Link href="/brain/jobs" className="text-xs text-fg-muted hover:text-fg">
              Jobs
            </Link>
            <ThemeToggleButton />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
