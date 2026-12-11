import type { Metadata } from 'next';
import { BlogBotanicalFrame } from '../../../components/blog-botanical-frame';
import { BlogDetailPage } from '../../../features/store/blog-detail-page';
import { apiBase } from '../../../lib/api';

type BlogMeta = {
  post?: {
    title: string;
    excerpt: string;
    coverImageUrl: string | null;
    metaTitle: string | null;
    metaDescription: string | null;
  };
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const res = await fetch(`${apiBase()}/blogs/${encodeURIComponent(slug)}`, {
      next: { revalidate: 60 },
    });
    if (res.ok) {
      const data = (await res.json()) as BlogMeta;
      if (data.post) {
        const title = data.post.metaTitle || `${data.post.title} | Home & Lifestyle`;
        const description = data.post.metaDescription || data.post.excerpt;
        return {
          title,
          description,
          openGraph: {
            title,
            description,
            ...(data.post.coverImageUrl ? { images: [{ url: data.post.coverImageUrl }] } : {}),
          },
        };
      }
    }
  } catch {
    // Fallback metadata when backend is offline during build/SSR
  }
  return {
    title: 'Journal | Home & Lifestyle',
    description: 'Editorial stories, styling notes, and care guides from Home & Lifestyle.',
  };
}

export default async function BlogDetailRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <BlogBotanicalFrame><BlogDetailPage key={slug} slug={slug} /></BlogBotanicalFrame>;
}
