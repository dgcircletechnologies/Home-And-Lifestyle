import Link from 'next/link';

export function StoreBreadcrumb({ current, parent }: { current: string; parent?: { label: string; href: string } }) {
  return <nav className="store-breadcrumb flex w-full flex-nowrap items-center gap-1.5 overflow-hidden whitespace-nowrap text-[11px] leading-tight mb-2.5 md:mb-7 md:inline-flex md:w-auto md:flex-wrap md:text-[.905rem]" aria-label="Breadcrumb">
    <Link href="/" className="shrink-0 whitespace-nowrap">Home</Link><span className="shrink-0" aria-hidden="true">/</span>
    {parent && <><Link href={parent.href} className="shrink-0 max-w-[115px] truncate whitespace-nowrap md:max-w-none">{parent.label}</Link><span className="shrink-0" aria-hidden="true">/</span></>}
    <span className="min-w-0 flex-1 truncate whitespace-nowrap md:flex-none" aria-current="page">{current}</span>
  </nav>;
}
