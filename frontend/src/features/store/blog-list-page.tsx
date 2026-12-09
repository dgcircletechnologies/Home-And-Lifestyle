'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '../../lib/api';
import { StoreBreadcrumb } from '../../components/store-breadcrumb';
import { formatBlogDate, publicBlogApi, type PublicBlogCard } from './blog-api';

export function BlogListCard({ post }: { post: PublicBlogCard }) {
  return (
    <article className="store-blog-card flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-white text-left">
      <Link href={`/blog/${post.slug}`} className="block aspect-[16/10] w-full overflow-hidden bg-[#FAF8F5]">
        {post.coverImageUrl ? (
          <img
            src={post.coverImageUrl}
            alt={post.title}
            className="size-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="grid size-full place-items-center bg-gradient-to-br from-[#ede3d6] to-[#d9c9ba] p-6 text-center font-[family-name:var(--font-display)] text-xl font-bold italic text-[#4d2946]">
            Home &amp; Lifestyle Journal
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col items-start gap-2 p-5 text-left">
        {post.category && (
          <span className="w-fit rounded-full bg-[#FFF8EF] border border-black/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#3B2D26]">
            {post.category}
          </span>
        )}
        <h2 className="m-0 font-[family-name:var(--font-display)] text-2xl font-bold not-italic leading-snug text-[#354B3D] line-clamp-2">
          <Link href={`/blog/${post.slug}`} className="store-blog-card-title text-inherit no-underline hover:text-[#354B3D]">
            {post.title}
          </Link>
        </h2>
        <p className="m-0 text-sm leading-relaxed text-[#5d5650] line-clamp-3">{post.excerpt}</p>
        <p className="mt-auto pt-2 text-xs font-medium text-[#766d66] tabular-nums">
          {formatBlogDate(post.publishedAt)}
          {post.publishedAt ? ' · ' : ''}
          {post.readTimeMinutes} min read
        </p>
      </div>
    </article>
  );
}

export function BlogListPage() {
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState('');
  const [items, setItems] = useState<PublicBlogCard[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(
    async (signal?: AbortSignal) => {
      try {
        const params = new URLSearchParams({ page: String(page), pageSize: '9' });
        if (category) params.set('category', category);
        const res = await publicBlogApi.list(params, signal);
        setItems(res.items);
        setCategories(res.categories);
        setTotalPages(res.totalPages);
        setError('');
      } catch (err) {
        if (err instanceof ApiError && err.status === 0) return;
        setError('Unable to load journal articles right now.');
      } finally {
        setLoading(false);
      }
    },
    [category, page],
  );

  useEffect(() => {
    const ctrl = new AbortController();
    const params = new URLSearchParams({ page: String(page), pageSize: '9' });
    if (category) params.set('category', category);
    publicBlogApi
      .list(params, ctrl.signal)
      .then(res => {
        setItems(res.items);
        setCategories(res.categories);
        setTotalPages(res.totalPages);
        setError('');
      })
      .catch(err => {
        if (err instanceof ApiError && err.status === 0) return;
        setError('Unable to load journal articles right now.');
      })
      .finally(() => setLoading(false));
    return () => ctrl.abort();
  }, [category, page]);

  return (
    <div className="store-browse text-left">
      <div className="store-browse-intro text-left">
        <StoreBreadcrumb current="Blog" />
        <h1>The Journal</h1>
        <p>Notes on warm interiors, everyday rituals, and caring for crafted pieces.</p>
      </div>

      {categories.length > 0 && (
        <nav aria-label="Blog topics" className="mb-8 flex flex-wrap items-center justify-start gap-2">
          <button
            type="button"
            onClick={() => {
              setCategory('');
              setPage(1);
            }}
            aria-pressed={!category}
            className={`store-blog-filter rounded-full px-4 py-1.5 text-sm transition-colors ${
              !category ? 'font-semibold' : 'font-medium'
            }`}
          >
            All Stories
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setPage(1);
              }}
              aria-pressed={category === cat}
              className={`store-blog-filter rounded-full px-4 py-1.5 text-sm transition-colors ${
                category === cat ? 'font-semibold' : 'font-medium'
              }`}
            >
              {cat}
            </button>
          ))}
        </nav>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" role="status">
          {Array.from({ length: 3 }, (_, idx) => (
            <div
              key={idx}
              className="h-80 rounded-2xl border border-[#ddd8ce] bg-[#f2ede4]"
              aria-hidden="true"
            />
          ))}
        </div>
      ) : error ? (
        <div className="store-empty" role="alert">
          <h2>Could not load articles</h2>
          <p>{error}</p>
          <button type="button" onClick={() => void load()}>
            Try again
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="store-empty">
          <h2>No articles published yet.</h2>
          <p>Check back soon for styling notes, care guides, and hosting ideas.</p>
          <Link href="/shop" className="store-home-cta">
            Browse the shop
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map(post => (
              <BlogListCard key={post.id} post={post} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav className="mt-10 flex items-center justify-start gap-3" aria-label="Blog pages">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                className="store-blog-page-btn min-h-10 rounded-full px-5 text-xs font-semibold disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-xs font-semibold text-[#5d5650] tabular-nums">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                className="store-blog-page-btn min-h-10 rounded-full px-5 text-xs font-semibold disabled:opacity-40"
              >
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
