import { api } from '../../lib/api';

export type PublicBlogCard = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImageUrl: string | null;
  category: string | null;
  tags: string[];
  authorName: string;
  readTimeMinutes: number;
  status: 'PUBLISHED';
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PublicBlogDetail = PublicBlogCard & {
  content: string;
  metaTitle: string | null;
  metaDescription: string | null;
};

export type PublicBlogList = {
  items: PublicBlogCard[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  categories: string[];
};

export type PublicBlogDetailResponse = {
  post: PublicBlogDetail;
  related: PublicBlogCard[];
};

export const publicBlogApi = {
  list: (params: URLSearchParams, signal?: AbortSignal) =>
    api<PublicBlogList>(`blogs?${params}`, { signal }),
  bySlug: (slug: string, signal?: AbortSignal) =>
    api<PublicBlogDetailResponse>(`blogs/${encodeURIComponent(slug)}`, { signal }),
};

export function formatBlogDate(iso: string | null): string {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
