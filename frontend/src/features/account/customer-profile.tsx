'use client';

import Link from 'next/link';
import { StoreItalicLastWord } from '../../components/editorial-heading';
import { useAuth } from '../auth/provider';
import { ProfileDetailsCard } from './profile-details-card';
import { ProfileCardSkeleton } from '../../components/Skeletons';

export function CustomerProfile() {
  const auth = useAuth();
  if (!auth.user) return <div className="store-account-page store-profile-page"><ProfileCardSkeleton /></div>;

  return (
    <div className="store-account-page store-profile-page">
      <nav className="store-breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/account">My Account</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Profile Details</span>
      </nav>
      <header className="store-flow-heading">
        <p className="store-kicker">Your details</p>
        <h1 className="store-editorial-title"><StoreItalicLastWord text="Profile Details" /></h1>
        <p>Keep your name, contact details, and photo feeling like you.</p>
      </header>
      <ProfileDetailsCard />
      <div className="store-profile-back-row">
        <Link href="/account" className="store-account-back">← Back to My Account</Link>
      </div>
    </div>
  );
}
