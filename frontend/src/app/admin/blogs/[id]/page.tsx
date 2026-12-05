import { BlogEditorPage } from '../../../../features/admin/blog-editor-page';

export default async function AdminEditBlogRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BlogEditorPage key={id} blogId={id} />;
}
