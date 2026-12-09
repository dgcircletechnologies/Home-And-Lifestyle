export function BotanicalLeafSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 320"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className ?? ''}`}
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
      <BotanicalLeafSvg className="absolute -left-2 -top-3 h-24 w-20 rotate-12 text-[#354B3D] opacity-[0.06] sm:opacity-[0.075]" />
      {/* Between logo and links */}
      <BotanicalLeafSvg className="hidden sm:block absolute left-[22%] -bottom-5 h-24 w-20 -rotate-12 text-[#354B3D] opacity-[0.07]" />
      {/* Between links and login/right icons */}
      <BotanicalLeafSvg className="hidden sm:block absolute right-[19%] -bottom-5 h-24 w-20 -scale-x-100 rotate-12 text-[#354B3D] opacity-[0.075]" />
      {/* Right */}
      <BotanicalLeafSvg className="absolute -right-3 -bottom-4 h-24 w-20 -scale-x-100 -rotate-12 text-[#354B3D] opacity-[0.06] sm:opacity-[0.075]" />
    </div>
  );
}

export function DrawerAmbientAccents() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      <BotanicalLeafSvg className="absolute -right-8 top-4 h-40 w-32 -scale-x-100 rotate-12 text-[#354B3D] opacity-[0.045]" />
      <div className="absolute -left-12 top-[44%] h-40 w-40 rounded-full bg-[#354B3D]/[0.06] blur-xl" />
      <BotanicalLeafSvg className="absolute -right-6 -bottom-4 h-40 w-32 -scale-x-100 -rotate-12 text-[#354B3D] opacity-[0.055]" />
    </div>
  );
}

export function DropdownAmbientAccent() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      <BotanicalLeafSvg className="absolute -right-4 -bottom-4 h-28 w-24 -scale-x-100 -rotate-12 text-[#354B3D] opacity-[0.06]" />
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
          <BotanicalLeafSvg className="absolute -left-10 -top-4 h-44 w-32 rotate-6 text-[#354B3D] opacity-[0.05] sm:h-64 sm:w-48 sm:opacity-[0.065]" />
          <div className="absolute -right-16 bottom-4 h-48 w-48 rounded-full bg-[#354B3D]/[0.07] blur-2xl sm:h-72 sm:w-72 sm:bg-[#354B3D]/[0.09]" />
        </>
      )}
      {v === 1 && (
        <>
          <div className="absolute -left-14 top-8 h-44 w-44 rounded-[46%_54%_42%_58%/55%_44%_56%_45%] bg-[#E8D8CA]/55 blur-xl sm:h-64 sm:w-64 sm:bg-[#E8D8CA]/65" />
          <div className="hidden sm:block absolute left-[38%] top-6 h-36 w-36 rounded-full bg-[#354B3D]/[0.05] blur-2xl" />
          <BotanicalLeafSvg className="absolute -right-8 bottom-0 h-44 w-32 -scale-x-100 -rotate-6 text-[#354B3D] opacity-[0.055] sm:h-64 sm:w-48 sm:opacity-[0.075]" />
        </>
      )}
      {v === 2 && (
        <>
          <BotanicalLeafSvg className="absolute -left-8 bottom-2 h-44 w-32 rotate-12 text-[#354B3D] opacity-[0.05] sm:h-64 sm:w-48 sm:opacity-[0.07]" />
          <div className="hidden sm:block absolute right-[28%] top-4 h-40 w-40 rounded-full bg-[#E8D8CA]/50 blur-xl" />
          <div className="absolute -right-16 top-6 h-48 w-48 rounded-full bg-[#354B3D]/[0.06] blur-2xl sm:h-68 sm:w-68 sm:bg-[#354B3D]/[0.08]" />
        </>
      )}
      {v === 3 && (
        <>
          <div className="absolute -left-14 bottom-4 h-48 w-48 rounded-full bg-[#354B3D]/[0.06] blur-2xl sm:h-68 sm:w-68 sm:bg-[#354B3D]/[0.08]" />
          <BotanicalLeafSvg className="absolute -right-10 -top-2 h-44 w-32 -scale-x-100 rotate-12 text-[#354B3D] opacity-[0.05] sm:h-64 sm:w-48 sm:opacity-[0.065]" />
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
                <BotanicalLeafSvg className="absolute -left-10 top-6 h-48 w-36 text-[#354B3D] opacity-[0.04] sm:h-72 sm:w-52 sm:opacity-[0.055]" />
                <div className="absolute -right-20 top-14 h-56 w-56 rounded-full bg-[#354B3D]/[0.06] blur-2xl sm:h-80 sm:w-80 sm:bg-[#354B3D]/[0.08]" />
                <div className="hidden sm:block absolute right-[26%] top-[46%] h-40 w-40 rounded-full bg-[#E8D8CA]/45 blur-xl" />
              </>
            )}
            {variant === 1 && (
              <>
                <div className="absolute -left-16 top-16 h-48 w-48 rounded-[46%_54%_42%_58%/55%_44%_56%_45%] bg-[#E8D8CA]/50 blur-xl sm:h-72 sm:w-72 sm:bg-[#E8D8CA]/60" />
                <BotanicalLeafSvg className="absolute -right-8 top-[34%] h-48 w-36 -scale-x-100 text-[#354B3D] opacity-[0.045] sm:h-72 sm:w-52 sm:opacity-[0.065]" />
              </>
            )}
            {variant === 2 && (
              <>
                <BotanicalLeafSvg className="absolute -left-8 top-20 h-44 w-32 rotate-12 text-[#354B3D] opacity-[0.04] sm:h-68 sm:w-48 sm:opacity-[0.06]" />
                <div className="hidden sm:block absolute left-[34%] top-[42%] h-44 w-44 rounded-full bg-[#354B3D]/[0.045] blur-2xl" />
                <div className="absolute -right-14 bottom-12 h-48 w-48 rounded-full bg-[#E8D8CA]/45 blur-xl sm:h-64 sm:w-64 sm:bg-[#E8D8CA]/55" />
              </>
            )}
            {variant === 3 && (
              <>
                <div className="absolute -left-16 top-24 h-52 w-52 rounded-full bg-[#354B3D]/[0.05] blur-2xl sm:h-72 sm:w-72 sm:bg-[#354B3D]/[0.07]" />
                <BotanicalLeafSvg className="absolute -right-10 bottom-10 h-48 w-36 -scale-x-100 -rotate-12 text-[#354B3D] opacity-[0.04] sm:h-72 sm:w-52 sm:opacity-[0.055]" />
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
