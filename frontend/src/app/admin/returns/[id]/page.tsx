import { ReturnDetailPage } from '../../../../features/admin/return-detail-page';
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ReturnDetailPage id={id} />;
}
