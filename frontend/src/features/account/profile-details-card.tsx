'use client';

import { useBodyScrollLock } from '../../lib/scroll-lock';
import { Camera, ChevronDown, LoaderCircle, Pencil, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Avatar } from '../../components/avatar';
import { StoreItalicLastWord } from '../../components/editorial-heading';
import { api, ApiError } from '../../lib/api';
import { useAuth } from '../auth/provider';
import type { UserGender } from '../auth/service';

const GENDER_LABELS: Record<UserGender, string> = {
  MALE: 'Male',
  FEMALE: 'Female',
  OTHER: 'Other',
  PREFER_NOT_TO_SAY: 'Prefer not to say',
};

function formatDate(value?: string | null, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!value) return null;
  const date = new Date(value.length === 10 ? `${value}T00:00:00Z` : value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', ...options }).format(date);
}

export function ProfileDetailsCard() {
  const auth = useAuth();
  const user = auth.user;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [maxBytes, setMaxBytes] = useState(5242880);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState<{ tone: 'success' | 'error'; message: string } | null>(null);
  const [modalError, setModalError] = useState('');

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<UserGender | ''>('');
  const [dateOfBirth, setDateOfBirth] = useState('');

  useEffect(() => {
    if (!user?.id) return;
    let live = true;
    api<{ maxBytes: number }>('account/photo/config')
      .then(value => { if (live) setMaxBytes(value.maxBytes); })
      .catch(() => undefined);
    return () => { live = false; };
  }, [user?.id]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setModalOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [modalOpen]);
  useBodyScrollLock(modalOpen);

  if (!user) return null;

  const openModal = () => {
    setName(user.name ?? '');
    setPhone(user.phone ?? '');
    setGender(user.gender ?? '');
    setDateOfBirth(user.dateOfBirth ?? '');
    setModalError('');
    setModalOpen(true);
  };

  const handleAvatarUpload = async (file: File | null) => {
    if (!file || photoBusy) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setToast({ tone: 'error', message: 'Choose a JPEG, PNG, or WebP image.' });
      return;
    }
    if (file.size > maxBytes) {
      setToast({ tone: 'error', message: `Choose an image no larger than ${(maxBytes / 1024 / 1024).toFixed(1)} MB.` });
      return;
    }
    setPhotoBusy(true);
    setToast(null);
    try {
      const form = new FormData();
      form.append('image', file);
      await api('account/photo', { method: 'POST', body: form, timeoutMs: 30000 });
      await auth.refreshUser();
      setToast({ tone: 'success', message: 'Profile photo updated.' });
    } catch (cause) {
      setToast({
        tone: 'error',
        message:
          cause instanceof ApiError && cause.code === 'IMAGE_STORAGE_UNAVAILABLE'
            ? 'Profile photos need Cloudinary configuration on the backend.'
            : cause instanceof ApiError
              ? cause.message
              : 'Unable to upload profile photo.',
      });
    } finally {
      setPhotoBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveAvatar = async () => {
    if (photoBusy || !user.avatarUrl) return;
    setPhotoBusy(true);
    setModalError('');
    try {
      await api('account/photo', { method: 'DELETE' });
      await auth.refreshUser();
      setToast({ tone: 'success', message: 'Profile photo removed.' });
    } catch (cause) {
      setModalError(cause instanceof ApiError ? cause.message : 'Unable to remove profile photo.');
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleSaveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    const trimmedName = name.trim();
    if (!trimmedName) {
      setModalError('Full name is required.');
      return;
    }
    setSaving(true);
    setModalError('');
    setToast(null);
    try {
      await api('account/profile', {
        method: 'PATCH',
        body: {
          name: trimmedName,
          phone: phone.trim() || null,
          gender: gender || null,
          dateOfBirth: dateOfBirth || null,
        },
      });
      await auth.refreshUser();
      setModalOpen(false);
      setToast({ tone: 'success', message: 'Profile details updated.' });
    } catch (cause) {
      setModalError(cause instanceof ApiError ? cause.message : 'Unable to save profile details.');
    } finally {
      setSaving(false);
    }
  };

  const memberSince = formatDate(user.createdAt, { month: 'long', year: 'numeric' });
  const formattedDob = formatDate(user.dateOfBirth, { day: 'numeric', month: 'short', year: 'numeric' });

  const inputClass =
    'w-full rounded-xl border border-[#D5BCA1] bg-white px-4 py-2.5 text-[14.5px] text-[#25221F] placeholder:text-[#887D70] outline-none transition-colors focus:border-[#8B5E3C] focus:ring-2 focus:ring-[#8B5E3C]/15';
  const labelClass = 'mb-1.5 block text-[12px] font-medium uppercase tracking-[0.06em] text-[#6E655B]';

  return (
    <section
      aria-label="Profile Details"
      className="mt-5 rounded-2xl border border-[#E5D6C4] bg-white p-5 shadow-[0_6px_24px_rgba(37,34,31,0.06)] sm:p-8"
    >
      <div className="mb-5 flex items-start justify-between gap-2 sm:gap-4">
        <div className="min-w-0">
          <p className="store-kicker mb-1">Personal information</p>
          <h2 className="font-serif text-[24px] font-semibold leading-tight text-[#25221F] sm:text-[30px]">
            <StoreItalicLastWord text="Profile Details" />
          </h2>
        </div>
        <button
          type="button"
          onClick={openModal}
          className="store-profile-edit-btn inline-flex items-center gap-1.5 h-8 px-3 text-[12.5px] font-medium whitespace-nowrap shrink-0 rounded-full border border-[#D5BCA1] bg-[#FFFFFF] text-[#4C341E] transition-all duration-200 hover:border-[#8B5E3C] hover:bg-[#FAF6F1] hover:text-[#25221F] active:scale-[0.97]"
        >
          <Pencil className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Edit Profile</span>
        </button>
      </div>

      {toast && (
        <p
          role={toast.tone === 'error' ? 'alert' : 'status'}
          className={`mb-5 rounded-xl border px-4 py-2.5 text-sm font-medium ${
            toast.tone === 'error'
              ? 'border-[#FCA5A5] bg-[#FFF1F0] text-[#DC2626]'
              : 'border-[#7C8F74]/50 bg-[#F2F6F0] text-[#4A6343]'
          }`}
        >
          {toast.message}
        </p>
      )}

      <div className="flex flex-col gap-5 border-b border-[#E5D6C4]/70 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4 sm:gap-5">
          <div className="relative h-20 w-20 shrink-0 sm:h-24 sm:w-24">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              aria-label="Upload profile photo"
              className="hidden"
              onChange={event => void handleAvatarUpload(event.target.files?.[0] ?? null)}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={photoBusy}
              aria-label="Change profile photo"
              className="store-profile-avatar-btn group relative block h-full w-full cursor-pointer rounded-full ring-2 ring-[#E5D6C4] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8B5E3C]"
            >
              <span className="block h-full w-full overflow-hidden rounded-full">
                <Avatar name={user.name} url={user.avatarUrl} size="lg" className="!h-full !w-full" />
              </span>
              <span
                aria-hidden="true"
                className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 rounded-full bg-[#25221F]/55 text-[11px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100"
              >
                {photoBusy ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <Camera className="h-4 w-4" />}
                <span>{photoBusy ? 'Saving…' : 'Change'}</span>
              </span>
              <span
                aria-hidden="true"
                className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#25221F] text-white shadow-sm sm:h-8 sm:w-8"
              >
                {photoBusy ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />}
              </span>
            </button>
          </div>

          <div className="min-w-0">
            <h3 className="truncate font-serif text-xl font-semibold text-[#25221F] sm:text-2xl">{user.name}</h3>
            <p className="mt-0.5 truncate text-sm text-[#6E655B]">{user.email}</p>
            {memberSince && <p className="mt-1 text-xs font-medium text-[#887D70]">Member since {memberSince}</p>}
          </div>
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-x-8 gap-y-5 pt-6 sm:grid-cols-2">
        <div>
          <dt className="mb-1 text-[11px] uppercase tracking-[0.1em] text-[#887D70]">Full Name</dt>
          <dd className="m-0 text-[15px] font-medium text-[#25221F]">{user.name}</dd>
        </div>
        <div>
          <dt className="mb-1 text-[11px] uppercase tracking-[0.1em] text-[#887D70]">Email Address</dt>
          <dd className="m-0 break-all text-[15px] font-medium text-[#25221F]">{user.email}</dd>
        </div>
        <div>
          <dt className="mb-1 text-[11px] uppercase tracking-[0.1em] text-[#887D70]">Phone Number</dt>
          <dd className={`m-0 text-[15px] font-medium tabular-nums ${user.phone ? 'text-[#25221F]' : 'italic text-[#887D70]'}`}>
            {user.phone ? `+91 ${user.phone}` : 'Not added'}
          </dd>
        </div>
        <div>
          <dt className="mb-1 text-[11px] uppercase tracking-[0.1em] text-[#887D70]">Gender</dt>
          <dd className={`m-0 text-[15px] font-medium ${user.gender ? 'text-[#25221F]' : 'italic text-[#887D70]'}`}>
            {user.gender ? GENDER_LABELS[user.gender] : 'Not added'}
          </dd>
        </div>
        <div>
          <dt className="mb-1 text-[11px] uppercase tracking-[0.1em] text-[#887D70]">Date of Birth</dt>
          <dd className={`m-0 text-[15px] font-medium tabular-nums ${formattedDob ? 'text-[#25221F]' : 'italic text-[#887D70]'}`}>
            {formattedDob ?? 'Not added'}
          </dd>
        </div>
        <div>
          <dt className="mb-1 text-[11px] uppercase tracking-[0.1em] text-[#887D70]">Account Created</dt>
          <dd className="m-0 text-[15px] font-medium text-[#25221F]">{memberSince ?? '—'}</dd>
        </div>
      </dl>

      {modalOpen && createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#25221F]/40 p-3 backdrop-blur-sm sm:p-6"
          onClick={event => { if (event.target === event.currentTarget) setModalOpen(false); }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-profile-modal-title"
            className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E5D6C4] bg-[#FAF6F1] p-5 shadow-[0_24px_64px_rgba(37,34,31,0.22)] sm:p-7"
          >
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 id="edit-profile-modal-title" className="font-serif text-[26px] font-semibold leading-tight text-[#25221F] sm:text-[30px]">
                Edit <em className="font-normal italic">Profile</em>
              </h2>
              <button
                type="button"
                aria-label="Close edit profile dialog"
                onClick={() => setModalOpen(false)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E5D6C4] bg-white text-[#25221F] transition-colors hover:bg-[#EFE5D8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B5E3C]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={e => void handleSaveProfile(e)} noValidate className="space-y-4">
              <div>
                <label htmlFor="edit-profile-name" className={labelClass}>
                  Full Name <span className="text-[#A53737]">*</span>
                </label>
                <input
                  id="edit-profile-name"
                  type="text"
                  required
                  maxLength={100}
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="edit-profile-email" className={labelClass}>
                  Email Address
                </label>
                <input
                  id="edit-profile-email"
                  type="email"
                  readOnly
                  value={user.email}
                  className="w-full cursor-not-allowed rounded-xl border border-[#D5BCA1]/70 bg-[#EFE5D8]/50 px-4 py-2.5 text-[14.5px] text-[#6E655B] outline-none"
                />
                <p className="mt-1 text-xs text-[#887D70]">Email is used for sign-in and cannot be changed here.</p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="edit-profile-phone" className={labelClass}>
                    Phone Number
                  </label>
                  <input
                    id="edit-profile-phone"
                    type="tel"
                    inputMode="tel"
                    maxLength={10}
                    placeholder="10-digit mobile number"
                    value={phone}
                    onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="edit-profile-gender" className={labelClass}>
                    Gender
                  </label>
                  <div className="relative">
                    <select
                      id="edit-profile-gender"
                      value={gender}
                      onChange={e => setGender(e.target.value as UserGender | '')}
                      className={`${inputClass} appearance-none pr-10`}
                    >
                      <option value="">Select gender</option>
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other</option>
                      <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E655B]" aria-hidden="true" />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="edit-profile-dob" className={labelClass}>
                  Date of Birth
                </label>
                <input
                  id="edit-profile-dob"
                  type="date"
                  value={dateOfBirth}
                  max={new Date().toISOString().slice(0, 10)}
                  onChange={e => setDateOfBirth(e.target.value)}
                  className={inputClass}
                />
              </div>

              {user.avatarUrl && (
                <div className="pt-1">
                  <button
                    type="button"
                    disabled={photoBusy}
                    onClick={() => void handleRemoveAvatar()}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A63D32] hover:underline disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Remove profile photo</span>
                  </button>
                </div>
              )}

              {modalError && (
                <p role="alert" className="text-sm font-medium text-[#DC2626]">
                  {modalError}
                </p>
              )}

              <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-[#E5D6C4]/70 pt-4 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  className="w-full whitespace-nowrap rounded-full border border-[#D5BCA1] bg-white px-6 py-2.5 text-[14.5px] font-medium text-[#25221F] transition-colors hover:bg-[#EFE5D8] disabled:opacity-50 sm:w-auto"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary-gradient w-full whitespace-nowrap rounded-full px-7 py-2.5 text-[14.5px] font-medium text-white disabled:opacity-50 sm:w-auto"
                >
                  {saving ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}
