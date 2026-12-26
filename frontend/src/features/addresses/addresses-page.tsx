'use client';
import { StoreItalicLastWord } from '../../components/editorial-heading';
import { Pencil, Trash2, X } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AddressForm } from './address-form';
import { addressesApi, addressLines, type Address } from './addresses-api';
import { StoreCTA } from '../store/store-cta';
import { AddressGridSkeleton } from '../../components/Skeletons';

export function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState<Address | 'new' | null>(null);
  const [busyId, setBusyId] = useState('');
  const load = useCallback(async () => { const rows = await addressesApi.list(); setAddresses(rows); setError(''); setLoading(false); }, []);
  useEffect(() => { let live = true; addressesApi.list().then(rows => { if (live) setAddresses(rows); }).catch(reason => { if (live) setError(reason instanceof Error ? reason.message : 'Addresses could not be loaded.'); }).finally(() => { if (live) setLoading(false); }); return () => { live = false; }; }, []);
  const save = async (input: Parameters<typeof addressesApi.create>[0]) => {
    const saved = editing && editing !== 'new' ? await addressesApi.update(editing.id, input) : await addressesApi.create(input);
    setAddresses(current => [...current.filter(row => row.id !== saved.id).map(row => saved.isDefault ? { ...row, isDefault: false } : row), saved].sort((a, b) => Number(b.isDefault) - Number(a.isDefault) || a.id.localeCompare(b.id)));
    setEditing(null); setNotice('Address saved.');
    void load().catch(() => setError('Address saved, but the latest list could not be loaded. Retry to refresh.'));
  };
  const setDefault = async (address: Address) => { setBusyId(address.id); setError(''); try { await addressesApi.update(address.id, { isDefault: true }); await load(); setNotice('Default address updated.'); } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not update the default address.'); } finally { setBusyId(''); } };
  const remove = async (address: Address) => { if (!window.confirm(`Delete the address for ${address.fullName}?`)) return; setBusyId(address.id); setError(''); try { await addressesApi.remove(address.id); await load(); setNotice('Address removed.'); } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not remove this address.'); } finally { setBusyId(''); } };
  useEffect(() => {
    if (!editing) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setEditing(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [editing]);
  return <div className="store-address-page">
    <nav className="store-breadcrumb" aria-label="Breadcrumb"><Link href="/account">My Account</Link><span aria-hidden="true">/</span><span aria-current="page">Manage addresses</span></nav>
    <div className="store-address-header">
      <div className="store-flow-heading"><p className="store-kicker">Your details</p><h1 className="store-editorial-title"><StoreItalicLastWord text="Manage Addresses"/></h1><p>Keep your favourite destinations close at hand.</p></div>
      {!loading && <StoreCTA onClick={() => { setEditing('new'); setNotice(''); }} className="btn-primary-gradient store-add-address">+ Add New Address</StoreCTA>}
    </div>
    {notice && <p role="status" className="store-form-success">{notice}</p>}
    {error && <p role="alert" className="store-form-error">{error} <button type="button" onClick={() => void load()}>Retry</button></p>}
    {loading ? <AddressGridSkeleton count={3} /> : <>
      {addresses.length > 0 ? <div className="store-address-list">{addresses.map(address => <article key={address.id} className="store-address-card" data-default={address.isDefault}>
        <div className="store-address-card-content"><div className="store-address-card-top"><span>{address.label ?? 'Address'}</span>{address.isDefault && <strong>Default</strong>}</div><h2>{address.fullName}</h2>{addressLines(address).map(line => <p key={line}>{line}</p>)}<p>+91 {address.phone}</p></div>
        <div className="store-address-card-actions mt-auto flex flex-wrap items-center gap-2.5 border-t border-[#E5D6C4]/70 pt-4">
          <button
            type="button"
            onClick={() => { setEditing(address); setNotice(''); }}
            className="store-address-pill-btn store-address-pill-btn--edit inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D5BCA1]/80 bg-[#FAF6F1] px-3.5 py-1.5 text-[13px] font-medium text-[#25221F] transition-colors hover:bg-[#EFE5D8]"
          >
            <Pencil className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            disabled={busyId === address.id}
            onClick={() => void remove(address)}
            className="store-address-pill-btn store-address-pill-btn--delete inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#FCA5A5]/80 bg-[#FFF1F0]/80 px-3.5 py-1.5 text-[13px] font-medium text-[#DC2626] transition-colors hover:bg-[#FEE2E2] disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Delete</span>
          </button>
          {!address.isDefault && <button type="button" disabled={busyId === address.id} onClick={() => void setDefault(address)}>Set as default</button>}
        </div>
      </article>)}</div> : <div className="store-address-empty"><h2 className="store-section-emphasis"><StoreItalicLastWord text="No Saved Addresses Yet."/></h2><p>Add an address to make checkout easier when you’re ready.</p></div>}
      {editing && createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#25221F]/40 p-3 backdrop-blur-sm sm:p-6"
          onClick={event => { if (event.target === event.currentTarget) setEditing(null); }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="address-modal-title"
            className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E5D6C4] bg-[#FAF6F1] p-5 shadow-[0_24px_64px_rgba(37,34,31,0.22)] sm:max-w-xl sm:p-7"
          >
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 id="address-modal-title" className="font-serif text-[26px] font-semibold leading-tight text-[#25221F] sm:text-[30px]">
                {editing === 'new' ? <>Add New <em className="font-normal italic">Address</em></> : <>Edit <em className="font-normal italic">Address</em></>}
              </h2>
              <button
                type="button"
                aria-label="Close address dialog"
                onClick={() => setEditing(null)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E5D6C4] bg-white text-[#25221F] transition-colors hover:bg-[#EFE5D8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B5E3C]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <AddressForm
              key={editing === 'new' ? 'new' : editing.id}
              initial={editing === 'new' ? undefined : editing}
              title={editing === 'new' ? 'Add New Address' : 'Edit Address'}
              inModal
              onSave={save}
              onCancel={() => setEditing(null)}
            />
          </div>
        </div>,
        document.body
      )}
    </>}
  </div>;
}
