import { apiClient } from './apiClient';
import type { BlogDetailResponse, BlogList } from '../types';

export type BlogListParams = { page?: number; pageSize?: number; category?: string; search?: string };

export const blogApi = {
  list: (params: BlogListParams = {}) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) if (value !== undefined && value !== '') query.set(key, String(value));
    const suffix = query.size ? `?${query.toString()}` : '';
    return apiClient<BlogList>(`blogs${suffix}`, { auth: false });
  },
  bySlug: (slug: string) => apiClient<BlogDetailResponse>(`blogs/${encodeURIComponent(slug)}`, { auth: false }),
  getBlogs: (params: BlogListParams = {}) => blogApi.list(params),
  getBlogBySlug: (slug: string) => blogApi.bySlug(slug),
};
