import { api } from '../../lib/api';

export type BlogPostStatus = 'DRAFT' | 'PUBLISHED';

export type BlogPostCard = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImageUrl: string | null;
  category: string | null;
  tags: string[];
  authorName: string;
  readTimeMinutes: number;
  status: BlogPostStatus;
  publishedAt: string | null;
  newsletterNotifiedAt?: string | null;
  newsletterNotifiedCount?: number | null;
  createdAt: string;
  updatedAt: string;
};

export type BlogPostDetail = BlogPostCard & {
  content: string;
  coverImagePublicId?: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
};

export type AdminBlogList = {
  items: BlogPostCard[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type BlogInput = {
  title: string;
  slug?: string;
  excerpt: string;
  content: string;
  coverImageUrl?: string | null;
  coverImagePublicId?: string | null;
  category?: string | null;
  tags?: string[];
  authorName?: string | null;
  status?: BlogPostStatus;
  metaTitle?: string | null;
  metaDescription?: string | null;
};

export const adminBlogService = {
  list: (params: URLSearchParams, signal?: AbortSignal) =>
    api<AdminBlogList>(`admin/blogs?${params}`, { signal }),
  detail: (id: string, signal?: AbortSignal) =>
    api<BlogPostDetail>(`admin/blogs/${id}`, { signal }),
  create: (input: BlogInput) =>
    api<BlogPostDetail>('admin/blogs', { method: 'POST', body: input }),
  update: (id: string, input: Partial<BlogInput>) =>
    api<BlogPostDetail>(`admin/blogs/${id}`, { method: 'PATCH', body: input }),
  remove: (id: string) =>
    api<{ deleted: boolean; id: string }>(`admin/blogs/${id}`, { method: 'DELETE' }),
  uploadDraftCover: (image: File) => {
    const form = new FormData();
    form.set('image', image);
    return api<{ url: string; publicId: string }>('admin/blogs/upload-cover', {
      method: 'POST',
      body: form,
      timeoutMs: 45000,
    });
  },
  uploadCover: (id: string, image: File) => {
    const form = new FormData();
    form.set('image', image);
    return api<BlogPostDetail>(`admin/blogs/${id}/cover`, {
      method: 'POST',
      body: form,
      timeoutMs: 45000,
    });
  },
  removeCover: (id: string) =>
    api<BlogPostDetail>(`admin/blogs/${id}/cover`, { method: 'DELETE' }),
  notifySubscribers: (id: string, force = false) =>
    api<{ targetedCount: number; sentCount: number; failedCount: number }>(`admin/blogs/${id}/notify-subscribers`, {
      method: 'POST',
      body: { force },
    }),
};
