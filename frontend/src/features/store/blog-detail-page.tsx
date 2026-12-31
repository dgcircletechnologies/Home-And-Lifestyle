'use client';
import { StoreItalicLastWord } from '../../components/editorial-heading';

import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ApiError } from '../../lib/api';
import { MarkdownContent } from '../../lib/markdown';
import { StoreBreadcrumb } from '../../components/store-breadcrumb';
import { formatBlogDate, publicBlogApi, type PublicBlogCard, type PublicBlogDetail } from './blog-api';
import { BlogListCard } from './blog-list-page';

export function BlogDetailPage({ slug }: { slug: string }) {
  const [post, setPost] = useState<PublicBlogDetail | null>(null);
  const [related, setRelated] = useState<PublicBlogCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const ctrl = new AbortController();
    publicBlogApi
      .bySlug(slug, ctrl.signal)
      .then(res => {
        setPost(res.post);
        setRelated(res.related);
      })
      .catch(err => {
        if (err instanceof ApiError && err.status === 0) return;
        setError(
          err instanceof ApiError && err.status === 404
            ? 'This article is unavailable or has not been published yet.'
            : 'Unable to load this article right now.',
        );
      })
      .finally(() => setLoading(false));
    return () => ctrl.abort();
  }, [slug]);

  if (loading) {
    return (
      <div className="store-browse" role="status">
        <p className="text-sm text-[#766d66]">Loading article…</p>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="store-browse store-empty">
        <h1 className="store-editorial-title"><StoreItalicLastWord text="Article Not Found"/></h1>
        <p>{error}</p>
        <Link href="/blog" className="mt-4 inline-flex items-center gap-2 font-bold text-[#4d2946]">
          <ArrowLeft size={16} /> Back to Blog
        </Link>
      </div>
    );
  }

  return (
    <article className="store-browse text-left">
      <div className="max-w-3xl text-left">
        <StoreBreadcrumb current={post.title} parent={{ label: 'Blog', href: '/blog' }} />

        <header className="text-left">
          {post.category && (
            <span className="store-blog-topic relative inline-block rounded-md px-2.5 py-1 text-[10px] min-[701px]:text-[11px] font-bold uppercase tracking-[0.04em] leading-none text-[#B91C1C]">
              {post.category}
            </span>
          )}
          <h1 className="store-product-title mt-3 font-[family-name:var(--font-display)] text-[36px] font-bold not-italic leading-[1.12] text-store-charcoal sm:text-[40px] md:text-[46px] lg:text-[50px]">
            {post.title}
          </h1>
          <p className="store-type-body-lg mt-3 text-[#5d5650]">{post.excerpt}</p>
          <p className="store-type-caption mt-4 font-medium tracking-wide text-[#766d66] tabular-nums">
            <span>{post.authorName}</span>
            {post.publishedAt && <span> · {formatBlogDate(post.publishedAt)}</span>}
            <span> · {post.readTimeMinutes} min read</span>
          </p>
        </header>
      </div>

      {post.coverImageUrl && (
        <div className="mt-8 max-w-4xl overflow-hidden rounded-2xl border border-black/10 bg-store-ivory">
          <img
            src={post.coverImageUrl}
            alt={post.title}
            className="aspect-[16/9] max-h-[500px] w-full object-cover"
          />
        </div>
      )}

      <div className="store-blog-prose mt-8 max-w-3xl text-left">
        <MarkdownContent content={post.content} />
      </div>

      <div className="mt-6 flex max-w-3xl flex-wrap items-center justify-start gap-3 border-t border-black/10 pt-5">
        <Link
          href="/shop"
          className="store-blog-cta-primary inline-flex min-h-11 items-center gap-2 rounded-full border-0 px-6 text-sm font-semibold no-underline outline-none"
        >
          Shop All <ArrowRight size={16} />
        </Link>
        <Link
          href="/blog"
          className="store-blog-cta-secondary inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold no-underline"
        >
          <ArrowLeft size={16} /> Back to Blog
        </Link>
      </div>

      {related.length > 0 && (
        <section className="mt-6 border-t border-black/10 pt-6 text-left" aria-labelledby="more-to-read">
          <h2
            id="more-to-read"
            className="store-section-emphasis mb-5 font-[family-name:var(--font-display)] text-3xl font-bold not-italic text-store-charcoal"
          >
            More to <em>Read</em>
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map(item => (
              <BlogListCard key={item.id} post={item} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
