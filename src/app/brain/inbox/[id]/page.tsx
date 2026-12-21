import { AnalysisDetailPage } from '@/components/inbox/AnalysisDetailPage';

export default async function BrainAnalysisDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AnalysisDetailPage id={id} />;
}
