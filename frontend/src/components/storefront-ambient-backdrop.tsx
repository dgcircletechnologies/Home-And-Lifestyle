export function BotanicalLeafSvg() {
  return (
    <svg
      viewBox="0 0 240 320"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none select-none h-full w-full"
    >
      <path
        d="M36 306C54 224 98 148 186 42"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M96 196C52 172 28 134 26 92C68 104 98 136 108 182"
        fill="currentColor"
      />
      <path
        d="M126 154C168 144 206 116 226 78C184 82 148 104 126 140"
        fill="currentColor"
      />
      <path
        d="M72 242C36 228 12 200 6 164C44 172 70 198 78 232"
        fill="currentColor"
      />
      <path
        d="M154 110C132 76 130 40 144 8C172 34 180 72 164 106"
        fill="currentColor"
      />
    </svg>
  );
}

export function NavbarAmbientAccents() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      {/* Left */}
      <span className="absolute -left-2 -top-3 h-24 w-20 rotate-12 text-store-taupe opacity-[0.12] sm:opacity-[0.15]"><BotanicalLeafSvg /></span>
      {/* Right */}
      <span className="absolute -right-2 -bottom-4 h-24 w-20 -scale-x-100 -rotate-12 text-store-taupe opacity-[0.12] sm:opacity-[0.15]"><BotanicalLeafSvg /></span>
    </div>
  );
}

export function DrawerAmbientAccents() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      <span className="absolute -right-2 top-4 h-40 w-32 -scale-x-100 rotate-12 text-store-taupe opacity-[0.11]"><BotanicalLeafSvg /></span>
      <span className="absolute -right-2 -bottom-4 h-40 w-32 -scale-x-100 -rotate-12 text-store-taupe opacity-[0.12]"><BotanicalLeafSvg /></span>
    </div>
  );
}

export function StorePageCornerLeaves() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none md:hidden">
      <span className="absolute -left-5 -top-5 h-40 w-32 rotate-12 text-store-taupe opacity-[0.11]"><BotanicalLeafSvg /></span>
      <span className="absolute -right-5 -top-5 h-40 w-32 -scale-x-100 -rotate-12 text-store-taupe opacity-[0.11]"><BotanicalLeafSvg /></span>
      <span className="absolute -bottom-5 -left-5 h-40 w-32 -scale-y-100 -rotate-12 text-store-taupe opacity-[0.11]"><BotanicalLeafSvg /></span>
      <span className="absolute -bottom-5 -right-5 h-40 w-32 -scale-x-100 -scale-y-100 rotate-12 text-store-taupe opacity-[0.11]"><BotanicalLeafSvg /></span>
    </div>
  );
}

export function DropdownAmbientAccent() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      <span className="absolute -right-2 -bottom-4 h-28 w-24 -scale-x-100 -rotate-12 text-store-taupe opacity-[0.12]"><BotanicalLeafSvg /></span>
    </div>
  );
}

export function SectionAmbientAccents({ variant = 0 }: { variant?: number }) {
  const v = ((variant % 4) + 4) % 4;
  return (
    <div
      aria-hidden="true"
      className="store-section-accents pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      {v === 0 && (
        <>
          <span className="absolute -left-2 -top-4 h-36 w-28 rotate-6 text-store-taupe opacity-[0.11] sm:h-64 sm:w-48 sm:opacity-[0.13]"><BotanicalLeafSvg /></span>
        </>
      )}
      {v === 1 && (
        <>
          <span className="absolute -right-2 bottom-0 h-36 w-28 -scale-x-100 -rotate-6 text-store-taupe opacity-[0.12] sm:h-64 sm:w-48 sm:opacity-[0.12]"><BotanicalLeafSvg /></span>
        </>
      )}
      {v === 2 && (
        <>
          <span className="absolute -left-2 bottom-2 h-36 w-28 rotate-12 text-store-taupe opacity-[0.11] sm:h-64 sm:w-48 sm:opacity-[0.13]"><BotanicalLeafSvg /></span>
        </>
      )}
      {v === 3 && (
        <>
          <span className="absolute -right-2 -top-2 h-36 w-28 -scale-x-100 rotate-12 text-store-taupe opacity-[0.11] sm:h-64 sm:w-48 sm:opacity-[0.13]"><BotanicalLeafSvg /></span>
        </>
      )}
    </div>
  );
}

const SCROLL_BANDS = [0, 1, 2, 3, 4, 5, 6, 7];

export function StorefrontAmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="store-ambient-backdrop pointer-events-none absolute inset-0 z-0 flex flex-col overflow-hidden select-none"
    >
      {SCROLL_BANDS.map(idx => {
        const variant = idx % 4;
        return (
          <div key={idx} className="relative h-[660px] w-full shrink-0 sm:h-[740px]">
            {variant === 0 && (
              <>
                <span className="absolute -left-2 top-6 h-36 w-28 text-store-taupe opacity-[0.10] sm:h-72 sm:w-52 sm:opacity-[0.12]"><BotanicalLeafSvg /></span>
              </>
            )}
            {variant === 1 && (
              <>
                <span className="absolute -right-2 top-[34%] h-36 w-28 -scale-x-100 text-store-taupe opacity-[0.11] sm:h-72 sm:w-52 sm:opacity-[0.13]"><BotanicalLeafSvg /></span>
              </>
            )}
            {variant === 2 && (
              <>
                <span className="absolute -left-2 top-20 h-36 w-28 rotate-12 text-store-taupe opacity-[0.10] sm:h-68 sm:w-48 sm:opacity-[0.12]"><BotanicalLeafSvg /></span>
              </>
            )}
            {variant === 3 && (
              <>
                <span className="absolute -right-2 bottom-10 h-36 w-28 -scale-x-100 -rotate-12 text-store-taupe opacity-[0.10] sm:h-72 sm:w-52 sm:opacity-[0.12]"><BotanicalLeafSvg /></span>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
