import { BotanicalLeafSvg } from './storefront-ambient-backdrop';

export function BlogBotanicalFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative w-full overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 hidden select-none overflow-hidden md:block">
        <span className="absolute right-6 top-8 h-64 w-52 rotate-12 text-store-taupe opacity-[0.12] lg:right-12"><BotanicalLeafSvg /></span>
        <span className="absolute right-0 top-[48%] h-64 w-52 -rotate-12 text-store-taupe opacity-[0.12]"><BotanicalLeafSvg /></span>
        <span className="absolute -right-4 top-[80%] h-64 w-52 rotate-6 text-store-taupe opacity-[0.10]"><BotanicalLeafSvg /></span>
      </div>
      <div className="relative z-10">{children}</div>
    </div>
  );
}
