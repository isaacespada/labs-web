/**
 * @file layout.tsx
 * @module app-portal
 * @tags @tag:ui:modal @tag:flow:client-portal @tag:data:profiles
 * @summary Layout protegido SSR para /portal/* (clientes autenticados y owner).
 */
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { PortalShell } from '@/components/portal/PortalShell';
import { getAuthenticatedSession } from '@/lib/supabase/server';

export default async function PortalLayout({ children }: { children: ReactNode }) {
  const session = await getAuthenticatedSession();
  if (!session) {
    redirect('/login?next=/portal');
  }

  return (
    <PortalShell userEmail={session.email} role={session.role}>
      {children}
    </PortalShell>
  );
}
