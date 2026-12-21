import { AssetDetailPage } from '@/components/assets/AssetDetailPage';

export default async function BrainAssetDetailRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <AssetDetailPage slug={slug} />;
}
