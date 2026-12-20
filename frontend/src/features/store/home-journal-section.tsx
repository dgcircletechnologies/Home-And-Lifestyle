'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SectionAmbientAccents } from '../../components/storefront-ambient-backdrop';
import { publicBlogApi, type PublicBlogCard } from './blog-api';
import { BlogListCard } from './blog-list-page';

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

  return <section className="store-journal store-band-cream relative w-full overflow-hidden pb-10 md:pb-14" aria-labelledby="home-journal-heading">
    <SectionAmbientAccents variant={0} />
    <div className="store-section relative z-10 mx-auto w-full max-w-[1440px] px-3 sm:px-5 lg:px-8" style={{ paddingBottom: 0 }}>
      <p className="mb-2 text-[13px] font-medium uppercase tracking-[0.2em] text-[#887D70]">Stories &amp; Guides</p>
      <div className="mb-6 flex items-center justify-between gap-3 md:mb-8">
        <h2 id="home-journal-heading" className="min-w-0 pr-1 text-[#25221F]" style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 'clamp(2.125rem,calc(3.5vw + 2px),3.125rem)', lineHeight: 1.2, margin: 0 }}>The <em>Journal</em></h2>
        <Link href="/blog" className="store-home-cta store-home-section-cta shrink-0"><span className="md:hidden">View all</span><span className="hidden md:inline">View all stories</span><ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
    </div>
    <div className="relative z-10 mx-auto w-full max-w-[1460px]">
      <div className="-mt-3 flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto px-3 pt-4 pb-8 scroll-pl-3 scroll-pr-3 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-5 sm:px-5 sm:scroll-pl-5 sm:scroll-pr-5 lg:gap-6 lg:px-8 lg:scroll-pl-8 lg:scroll-pr-8" role="region" aria-label="Latest journal stories" tabIndex={0}>
        {posts.map(post => <BlogListCard key={post.id} post={post} className="w-[82vw] max-w-[320px] shrink-0 snap-start md:w-[320px] lg:w-[360px] lg:max-w-none" />)}
      </div>
    </div>
  </section>;
}
