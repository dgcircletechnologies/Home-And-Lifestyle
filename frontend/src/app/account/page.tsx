'use client';
import { StoreItalicLastWord } from '../../components/editorial-heading';

import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Heart, LogOut, MapPin, ShoppingBag, UserRound } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Avatar } from '../../components/avatar';
import { useAuth } from '../../features/auth/provider';
import { ProfileCardSkeleton } from '../../components/Skeletons';

const sections = [
  { href: '/account/profile', title: 'Profile Details', description: 'Personal info, phone, gender, date of birth & photo.', Icon: UserRound },
  { href: '/account/orders', title: 'My Orders', description: 'Track orders, cancel & return items.', Icon: ShoppingBag },
  { href: '/account/addresses', title: 'Manage Addresses', description: 'Saved shipping & billing addresses.', Icon: MapPin },
  { href: '/wishlist', title: 'Wishlist', description: 'Saved favorites.', Icon: Heart },
];

export default function Account() {
  const auth = useAuth();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const signOut = async () => {
    if (busy) return;
    setBusy(true);
    setError('');
    try { await auth.logout(); router.replace('/'); }
    catch { setError('Sign out could not reach the server. Please try again.'); }
    finally { setBusy(false); }
  };
  if (!auth.user) return <div className="store-account-page store-account-hub max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12"><ProfileCardSkeleton /></div>;
  return (
    <div className="store-account-page store-account-hub max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <nav className="store-breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">My Account</span>
      </nav>
      <header className="store-flow-heading">
        <p className="store-kicker">Your space</p>
        <h1 className="store-editorial-title"><StoreItalicLastWord text="My Account"/></h1>
        <p>A place for your details, orders and delivery addresses.</p>
      </header>

      <section
        aria-label="Signed-in customer"
        className="rounded-2xl border border-[#E5D6C4] bg-white p-5 shadow-[0_4px_18px_rgba(37,34,31,0.05)] sm:p-7"
      >
        <div className="flex min-w-0 items-center gap-4 sm:gap-5">
          <Avatar
            name={auth.user.name}
            url={auth.user.avatarUrl}
            size="lg"
            className="!h-16 !w-16 shrink-0 ring-2 ring-[#E5D6C4] sm:!h-20 sm:!w-20"
          />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8B5E3C]">Welcome home</p>
            <h2 className="mt-1 truncate font-serif text-2xl font-semibold text-[#25221F]">{auth.user.name}</h2>
            <p className="mt-0.5 truncate text-sm text-[#887D70]">{auth.user.email}</p>
            <Link
              href="/account/profile"
              className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-[#8B5E3C] transition-colors hover:text-[#4C341E]"
            >
              <span>Profile Details</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {error && <p className="store-form-error" role="alert">{error}</p>}

      <nav className="store-account-grid mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2" aria-label="Account sections">
        {sections.map(section => (
          <Link
            key={section.href}
            href={section.href}
            className="group flex h-full w-full flex-col justify-between rounded-2xl border border-[#E5D6C4] bg-white p-5 text-[#25221F] shadow-[0_4px_18px_rgba(37,34,31,0.05)] transition-all hover:-translate-y-0.5 hover:border-[#D5BCA1] hover:shadow-[0_8px_24px_rgba(37,34,31,0.08)] sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E5D6C4] bg-[#F4EFE6] text-[#4C341E]"
                aria-hidden="true"
              >
                <section.Icon size={18} strokeWidth={1.75} />
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#AAA093] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="mt-4 font-serif text-lg font-semibold leading-snug text-[#25221F]">
                {section.title}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-[#887D70]">
                {section.description}
              </p>
            </div>
          </Link>
        ))}
      </nav>

      <button
        type="button"
        className="store-account-signout-full mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl border-0 bg-[#DC2626] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B91C1C] active:bg-[#991B1B] disabled:cursor-not-allowed disabled:opacity-60"
        disabled={busy}
        onClick={() => void signOut()}
      >
        <LogOut className="h-4 w-4 shrink-0 text-white" aria-hidden="true" />
        <span>{busy ? 'Signing out…' : 'Sign Out'}</span>
      </button>
    </div>
  );
}
