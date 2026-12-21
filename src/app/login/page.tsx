import { Suspense } from 'react';
import { LoginPage } from '@/components/auth/LoginPage';

export default function LoginRoute() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-fg-muted">Cargando...</div>}>
      <LoginPage />
    </Suspense>
  );
}
