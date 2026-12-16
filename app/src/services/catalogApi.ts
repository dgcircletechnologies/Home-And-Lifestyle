import { apiClient } from './apiClient';
import type { Category, CategoryDetail, Product, ProductDetail, ProductPage, Promotion, ReviewInput, ReviewSubmission, ShopFilters, ShopPage, StoreCollection, StoreHome, StoreMenu, StoreReviews } from '../types';

const queryString = (params?: Record<string, string | number | boolean | undefined>) => {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params ?? {})) if (value !== undefined && value !== '' && value !== false) query.set(key, String(value));
  const encoded = query.toString();
  return encoded ? `?${encoded}` : '';
};

export const catalogApi = {
  home: () => apiClient<StoreHome>('storefront/home', { auth: false }),
  offers: () => apiClient<Promotion[]>('storefront/offers', { auth: false }),
  navigation: () => apiClient<StoreMenu>('storefront/navigation', { auth: false }),
  categories: (params?: { showOnHomePage?: boolean }) => apiClient<Category[]>(`storefront/categories${queryString(params)}`, { auth: false }),
  category: (slug: string) => apiClient<CategoryDetail>(`storefront/categories/${encodeURIComponent(slug)}`, { auth: false }),
  shop: (params?: Record<string, string | number | boolean | undefined>, signal?: AbortSignal) => apiClient<ShopPage>(`storefront/shop${queryString(params)}`, { auth: false, signal }),
  products: (params?: Record<string, string | number | boolean | undefined>) => apiClient<ProductPage>(`storefront/products${queryString(params)}`, { auth: false }),
  searchProducts: (search: string, page = 1, signal?: AbortSignal) =>
    apiClient<ProductPage>(`storefront/products${queryString({ search: search.trim().replace(/\s+/gu, ' '), page })}`, { auth: false, signal }),
  product: (slug: string) => apiClient<Product>(`storefront/products/${encodeURIComponent(slug)}`, { auth: false }),
  productById: (id: string) => apiClient<Product>(`storefront/products/by-id/${encodeURIComponent(id)}`, { auth: false }),
  reviews: (slug: string, page = 1) => apiClient<StoreReviews>(`storefront/products/${encodeURIComponent(slug)}/reviews${queryString({ page })}`, { auth: false }),
  submitReview: (slug: string, body: ReviewInput) => apiClient<ReviewSubmission>(`customer/products/${encodeURIComponent(slug)}/reviews`, { method: 'POST', body }),
  collection: (slug: string) => apiClient<StoreCollection>(`storefront/collections/${encodeURIComponent(slug)}`, { auth: false }),
  pin: (pin: string) => apiClient<{ pinCode: string; available: boolean; message: string }>(`storefront/serviceability/${encodeURIComponent(pin)}`, { auth: false }),
  getCategories: async (params?: { showOnHomePage?: boolean }) => {
    const [menu, directory, offers] = await Promise.all([catalogApi.navigation(), catalogApi.categories(params), catalogApi.offers()]);
    const visibleInNav = new Set(menu.categories.flatMap(root => [root.id, ...(root.children ?? []).map(child => child.id)]));
    const offerFor = (category: Category) => offers.find(offer => offer.targetType === 'CATEGORY' && offer.targetId === category.id) ?? null;
    const enriched = directory.map(category => ({
      ...category,
      showInNavbar: visibleInNav.has(category.id),
      activeOffer: offerFor(category),
    }));
    return enriched.map(category => ({ ...category,
      children: enriched.filter(child => child.parentId === category.id),
    }));
  },
  getCategoryBySlug: (slug: string) => catalogApi.category(slug),
  getCollections: async () => (await catalogApi.navigation()).collections,
  getCollectionBySlug: (slug: string) => catalogApi.collection(slug),
  getProducts: (filters?: ShopFilters) => catalogApi.shop(filters),
  getProductBySlug: async (slug: string): Promise<ProductDetail> => {
    const [product, reviews] = await Promise.all([catalogApi.product(slug), catalogApi.reviews(slug)]);
    return { ...product, reviews };
  },
  createProductReview: (slug: string, payload: ReviewInput) => catalogApi.submitReview(slug, payload),
  getActiveOffers: () => catalogApi.offers(),
  getHeroProducts: async () => (await catalogApi.home()).heroProducts ?? [],
  getHomeVideoProducts: async () => (await catalogApi.home()).videoProducts ?? [],
};
