'use client';
import { StoreItalicLastWord } from '../../components/editorial-heading';

import Link from 'next/link';
import { Calendar, Clock } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '../../lib/api';
import { StoreBreadcrumb } from '../../components/store-breadcrumb';
import { formatBlogDate, publicBlogApi, type PublicBlogCard } from './blog-api';

export function BlogListCard({ post, className }: { post: PublicBlogCard; className?: string }) {
  const [imageFailed, setImageFailed] = useState(false);
  const topic = post.category || post.tags?.find(Boolean);
  const dateLabel = formatBlogDate(post.publishedAt);
  const hasReadTime = post.readTimeMinutes > 0;
  return (
    <article
      className={`store-blog-card group flex flex-col overflow-hidden rounded-[20px] bg-[#FFFFFF] p-0 text-left shadow-[0_10px_28px_rgba(37,34,31,0.09)] transform-gpu origin-center transition-all duration-300 ease-out hover:z-10 hover:-translate-y-1 hover:scale-[1.03] hover:shadow-[0_18px_40px_rgba(37,34,31,0.16)] motion-reduce:hover:scale-100 motion-reduce:hover:translate-y-0 ${className ?? ''}`}
    >
      <Link href={`/blog/${post.slug}`} className="store-blog-card-link flex h-full flex-col text-left no-underline" aria-label={`Read ${post.title}`}>
        <div className="relative aspect-[32/23] w-full overflow-hidden bg-[#E5D6C4]">
          {post.coverImageUrl && !imageFailed ? (
            <img
              src={post.coverImageUrl}
              alt={post.title}
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
              loading="lazy"
            />
          ) : (
            <div className="grid h-full w-full place-items-center p-6 text-center font-[family-name:var(--font-display)] text-2xl font-semibold italic text-[#25221F]/70">
              The Journal
            </div>
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-[#25221F]/20 to-transparent" aria-hidden="true" />
          {topic && (
            <span className="store-blog-topic absolute top-3 left-3 max-w-[calc(100%-1.5rem)] truncate rounded-md px-2.5 py-1 text-[10px] min-[701px]:text-[11px] font-bold uppercase tracking-[0.04em] leading-none text-[#B91C1C]">
              {topic}
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col px-4 pt-3.5 pb-4 text-left">
          <h2 className="!m-0 line-clamp-2 !font-[family-name:var(--font-sans)] !text-[16.5px] !font-semibold not-italic !leading-tight text-[#25221F] transition-colors group-hover:text-[#8B5E3C] sm:!text-[17.5px]">
            {post.title}
          </h2>
          {post.excerpt && (
            <p className="mt-1.5 mb-0 line-clamp-2 font-[family-name:var(--font-sans)] text-[15px] font-normal !leading-snug text-[#887D70]">
              {post.excerpt}
            </p>
          )}
          {(dateLabel || hasReadTime) && (
            <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-2.5 font-[family-name:var(--font-sans)] text-[14px] text-[#887D70] tabular-nums">
              {dateLabel && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 shrink-0 text-[#AAA093]" aria-hidden="true" />
                  <time dateTime={post.publishedAt ?? undefined}>{dateLabel}</time>
                </span>
              )}
              {dateLabel && hasReadTime && (
                <span className="text-[#AAA093]/60" aria-hidden="true">|</span>
              )}
              {hasReadTime && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-[#AAA093]" aria-hidden="true" />
                  <span>{post.readTimeMinutes} {post.readTimeMinutes === 1 ? 'min' : 'mins'} read</span>
                </span>
              )}
            </div>
          )}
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
        <h1 className="store-editorial-title store-journal-heading">The <em>Journal</em></h1>
        <p>Notes on warm interiors, everyday rituals, and caring for crafted pieces.</p>
      </div>

      {categories.length > 0 && (
        <div className="relative mb-6 md:mb-8">
          <nav
            aria-label="Blog topics"
            className="-mx-4 flex flex-nowrap items-center justify-start gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:py-0"
          >
            <button
              type="button"
              onClick={() => {
                setCategory('');
                setPage(1);
              }}
              aria-pressed={!category}
              className={`store-blog-filter shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs outline-none ring-0 transition-colors focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 md:px-4 md:py-1.5 md:text-sm ${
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
                className={`store-blog-filter shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs outline-none ring-0 transition-colors focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 md:px-4 md:py-1.5 md:text-sm ${
                  category === cat ? 'font-semibold' : 'font-medium'
                }`}
              >
                {cat}
              </button>
            ))}
          </nav>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -right-4 w-8 bg-gradient-to-l from-[#FAF6F1] to-transparent md:hidden"
          />
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-x-5 gap-y-8 md:grid-cols-2 md:gap-x-6 md:gap-y-10 lg:grid-cols-3" role="status">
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
          <h2 className="store-section-emphasis"><StoreItalicLastWord text="Could Not Load Articles"/></h2>
          <p>{error}</p>
          <button type="button" onClick={() => void load()}>
            Try again
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="store-empty">
          <h2 className="store-section-emphasis"><StoreItalicLastWord text="No Articles Published Yet."/></h2>
          <p>Check back soon for styling notes, care guides, and hosting ideas.</p>
          <Link href="/shop" className="store-home-cta">
            Browse the shop
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-x-5 gap-y-8 md:grid-cols-2 md:gap-x-6 md:gap-y-10 lg:grid-cols-3">
            {items.map(post => (
              <BlogListCard key={post.id} post={post} className="mx-auto w-full max-w-[90%]" />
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
