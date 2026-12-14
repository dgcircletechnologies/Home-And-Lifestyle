'use client';

import Link from 'next/link';
import { Clock, Tag } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '../../lib/api';
import { StoreBreadcrumb } from '../../components/store-breadcrumb';
import { publicBlogApi, type PublicBlogCard } from './blog-api';

export function BlogListCard({ post }: { post: PublicBlogCard }) {
  return (
    <article className="store-blog-card flex flex-col overflow-hidden rounded-2xl border border-[rgba(170,160,147,0.12)] bg-white text-left">
      <Link href={`/blog/${post.slug}`} className="store-blog-card-link group flex h-full flex-col text-left">
      <div className="block aspect-[16/10] w-full overflow-hidden bg-store-beige/45">
        {post.coverImageUrl ? (
          <img
            src={post.coverImageUrl}
            alt={post.title}
            className="size-full object-cover transition-transform duration-300 ease-out group-hover:scale-105 group-focus-visible:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="grid size-full place-items-center p-6 text-center font-[family-name:var(--font-display)] text-2xl font-semibold italic text-store-charcoal">
            The Journal
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col items-start gap-2 p-5 text-left">
        {post.category && (
          <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[rgba(170,160,147,0.35)] bg-[#FFFFFF] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-store-charcoal">
            <Tag size={14} className="shrink-0 text-store-charcoal" aria-hidden="true" />
            <span className="min-w-0 truncate">{post.category}</span>
          </span>
        )}
        <h2 className="m-0 line-clamp-2 font-[family-name:var(--font-display)] text-[22px] font-semibold not-italic leading-[1.25] text-store-charcoal">{post.title}</h2>
        {post.excerpt && <p className="m-0 line-clamp-2 font-[family-name:var(--font-sans)] text-sm font-normal leading-relaxed text-store-grey">{post.excerpt}</p>}
        <span className="mt-auto inline-flex items-center gap-1.5 whitespace-nowrap pt-2 font-[family-name:var(--font-sans)] text-[13px] font-medium text-store-grey tabular-nums">
          <Clock size={14} className="shrink-0" aria-hidden="true" /> {post.readTimeMinutes} min read
        </span>
      </div>
      </Link>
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
    <div className="store-browse store-blog-page text-left">
      <div className="store-browse-intro text-left">
        <StoreBreadcrumb current="Blog" />
        <h1 className="store-journal-heading">The <em>Journal</em></h1>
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
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6 lg:grid-cols-3" role="status">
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
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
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
