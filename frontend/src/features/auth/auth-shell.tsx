import { StoreItalicLastWord } from '../../components/editorial-heading';
import Image from 'next/image';
import Link from 'next/link';

export function AuthShell({ children, eyebrow = 'Home & Lifestyle', title, intro, editorialTitle = false }: { children: React.ReactNode; eyebrow?: string; title: React.ReactNode; intro: string; editorialTitle?: boolean }) {
  return <div className="auth-shell w-full">
    <div className="mx-auto grid min-h-[calc(100svh-9rem)] w-full max-w-[1440px] overflow-hidden border-y border-[var(--hl-border)] bg-[var(--hl-surface)] lg:min-h-[calc(100svh-5rem)] lg:grid-cols-[46%_54%] lg:border-x">
      <aside className="relative hidden min-h-full overflow-hidden lg:block" aria-label="Home and Lifestyle inspiration">
        <Image src="/images/auth-interior.png" alt="A warmly lit living space with a table lamp, ceramics, and greenery" fill priority sizes="(min-width: 1024px) 46vw, 0px" className="object-cover object-center" />
        <div className="absolute inset-0 bg-gradient-to-t from-[color:rgb(20_38_32_/_0.82)] via-[color:rgb(20_38_32_/_0.18)] to-transparent" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-end p-9 text-white"><span className="rounded-full border border-white/35 px-3 py-1 text-[13px] font-semibold tracking-[0.16em] uppercase">Everyday living</span></div>
        <div className="absolute inset-x-0 bottom-0 p-10 text-white"><p className="store-eyebrow-type mb-3 text-white/75">Thoughtful spaces</p><h2 className="store-major-heading max-w-sm tracking-tight"><StoreItalicLastWord text="Pieces For The Way You Live."/></h2><p className="mt-5 max-w-sm text-sm leading-6 text-white/80">A considered collection for rooms that feel distinctly yours.</p></div>
      </aside>
      <section className="flex min-w-0 items-start justify-center px-5 py-5 sm:px-8 sm:py-6 lg:px-12 xl:px-20" aria-labelledby="auth-title">
        <div className="w-full max-w-[28rem]">
          <Link href="/" className="mb-3 inline-block font-serif text-xl font-semibold tracking-tight text-[#25221F] transition-colors hover:text-[#8B5E3C] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8B5E3C]">{eyebrow}</Link>
          <h1 id="auth-title" className="store-editorial-title m-0 tracking-tight text-[#25221F]">{typeof title === 'string' ? <StoreItalicLastWord text={title}/> : title}</h1>
          <p className="mt-2.5 max-w-md text-[16px] leading-6 text-[var(--hl-muted)]">{intro}</p>
          <div className="mt-5">{children}</div>
        </div>
      </section>
    </div>
  </div>;
}
