import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { BrainShell } from '@/components/shell/BrainShell';
import { getOwnerSession } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function BrainLayout({ children }: { children: ReactNode }) {
  const owner = await getOwnerSession();
  if (!owner) {
    redirect('/login?error=forbidden');
  }

  return <BrainShell ownerEmail={owner.email}>{children}</BrainShell>;
}
