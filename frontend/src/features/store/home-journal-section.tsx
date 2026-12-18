'use client';

import Link from 'next/link';
import { ArrowRight, Clock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SectionAmbientAccents } from '../../components/storefront-ambient-backdrop';
import { formatBlogDate, publicBlogApi, type PublicBlogCard } from './blog-api';

function JournalCard({ post }: { post: PublicBlogCard }) {
  const [imageFailed, setImageFailed] = useState(false);
  const topic = post.category || post.tags.find(Boolean);
  return <article className="store-journal-card group relative flex w-[82vw] max-w-[320px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-[#AAA093]/20 bg-white shadow-[0_6px_22px_rgba(37,34,31,0.09)] transform-gpu origin-center transition-all duration-300 ease-out hover:z-10 hover:-translate-y-1 hover:scale-[1.03] hover:border-[#8B5E3C]/35 hover:shadow-[0_16px_38px_rgba(37,34,31,0.16)] motion-reduce:hover:scale-100 motion-reduce:hover:translate-y-0 md:w-[320px] lg:w-[360px] lg:max-w-none">
    <Link href={`/blog/${post.slug}`} className="flex h-full flex-col focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#8B5E3C]" aria-label={`Read ${post.title}`}>
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E5D6C4]">
        {post.coverImageUrl && !imageFailed ? <img src={post.coverImageUrl} alt="" loading="lazy" onError={() => setImageFailed(true)} className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]" />
          : <div className="grid h-full w-full place-items-center font-[family-name:var(--font-display)] text-5xl italic text-[#8B5E3C]/55" aria-hidden="true">J.</div>}
        {topic && <span className="absolute left-3 top-3 max-w-[calc(100%-1.5rem)] truncate rounded-full bg-[#F4EFE6]/90 px-2.5 py-1 text-[11px] font-medium text-[#25221F] backdrop-blur-sm">{topic}</span>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        {(post.readTimeMinutes > 0 || post.publishedAt) && <div className="flex flex-wrap items-center gap-3 text-xs text-[#887D70]">
          {post.readTimeMinutes > 0 && <span className="inline-flex items-center gap-1.5"><Clock size={14} aria-hidden="true" />{post.readTimeMinutes} min read</span>}
          {post.publishedAt && <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt)}</time>}
        </div>}
        <h3 className="mt-2.5 line-clamp-2 font-[family-name:var(--font-display)] text-[20px] font-normal leading-[1.25] text-[#25221F] transition-colors group-hover:text-[#8B5E3C] sm:text-[22px]">{post.title}</h3>
        {post.excerpt && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#887D70]">{post.excerpt}</p>}
        <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[13px] font-semibold text-[#8B5E3C] transition-all group-hover:gap-2.5">Read story <ArrowRight size={15} aria-hidden="true" /></span>
      </div>
    </Link>
  </article>;
}

export function HomeJournalSection() {
  const [posts, setPosts] = useState<PublicBlogCard[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    publicBlogApi.list(new URLSearchParams({ page: '1', pageSize: '9' }), controller.signal)
      .then(result => setPosts(result.items.filter(post => post.status === 'PUBLISHED').sort((a, b) =>
        Date.parse(b.publishedAt ?? b.createdAt) - Date.parse(a.publishedAt ?? a.createdAt)).slice(0, 9)))
      .catch(() => {});
    return () => controller.abort();
  }, []);
  if (!posts.length) return null;

  return <section className="store-journal store-band-cream relative w-full overflow-hidden" aria-labelledby="home-journal-heading">
    <SectionAmbientAccents variant={0} />
    <div className="store-section relative z-10 mx-auto w-full max-w-[1440px] px-3 sm:px-5 lg:px-8" style={{ paddingBottom: 0 }}>
      <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[#887D70]">Stories &amp; Guides</p>
      <div className="mb-6 flex items-center justify-between gap-3 md:mb-8">
        <h2 id="home-journal-heading" className="min-w-0 pr-1 text-[#25221F]" style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 'clamp(2rem,3.5vw,3rem)', lineHeight: 1.2, margin: 0 }}>The <em>Journal</em></h2>
        <Link href="/blog" className="store-home-cta store-home-section-cta shrink-0"><span className="md:hidden">View all</span><span className="hidden md:inline">View all stories</span><ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
    </div>
    <div className="relative z-10 mx-auto w-full max-w-[1460px]">
      <div className="-mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-3 pt-12 pb-[clamp(2.75rem,4.95vw,4.675rem)] scroll-pl-3 scroll-pr-3 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-5 sm:px-5 sm:scroll-pl-5 sm:scroll-pr-5 lg:gap-6 lg:px-8 lg:scroll-pl-8 lg:scroll-pr-8" role="region" aria-label="Latest journal stories" tabIndex={0}>
        {posts.map(post => <JournalCard key={post.id} post={post} />)}
      </div>
    </div>
  </section>;
}
