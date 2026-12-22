/**
 * @file page.tsx
 * @module presales
 * @tags @tag:route:public-preview @tag:flow:public-presales-preview
 * @summary Ruta pública compartible /preview/[token] para enseñar propuestas y maquetas sin login.
 */
import { PublicPreviewPage } from '@/components/presales/PublicPreviewPage';

export default async function PreviewProposalRoute({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <PublicPreviewPage token={token} />;
}
