'use client';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { ApiError } from '../../lib/api';
import { StoreCTA } from '../store/store-cta';
import type { Address, AddressInput } from './addresses-api';

const blank: AddressInput = { fullName: '', phone: '', line1: '', line2: '', city: '', state: '', pinCode: '', label: 'Home', isDefault: false };
type Field = keyof AddressInput;
const validate = (value: AddressInput) => {
  const errors: Partial<Record<Field, string>> = {};
  for (const field of ['fullName', 'line1', 'city', 'state'] as const) if (!value[field].trim()) errors[field] = 'This field is required.';
  if (!/^[6-9][0-9]{9}$/.test(value.phone)) errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  if (!/^[1-9][0-9]{5}$/.test(value.pinCode)) errors.pinCode = 'Enter a valid 6-digit Indian PIN code.';
  return errors;
};

export function AddressForm({ initial, onSave, onCancel, title = 'Add New Address', inModal = false }: { initial?: Address; onSave: (input: AddressInput) => Promise<void>; onCancel: () => void; title?: string; inModal?: boolean }) {
  const [value, setValue] = useState<AddressInput>(initial ? { fullName: initial.fullName, phone: initial.phone, line1: initial.line1, line2: initial.line2 ?? '', city: initial.city, state: initial.state, pinCode: initial.pinCode, label: initial.label ?? 'Other', isDefault: initial.isDefault } : blank);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = <K extends Field>(field: K, next: AddressInput[K]) => { setValue(current => ({ ...current, [field]: next })); setErrors(current => ({ ...current, [field]: undefined })); };
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); const problems = validate(value); setErrors(problems); setError(''); if (Object.keys(problems).length) return;
    setBusy(true);
    try { await onSave({ ...value, fullName: value.fullName.trim(), line1: value.line1.trim(), line2: value.line2?.trim() || null, city: value.city.trim(), state: value.state.trim() }); }
    catch (reason) { if (reason instanceof ApiError && reason.fields) setErrors(Object.fromEntries(Object.entries(reason.fields).map(([key, messages]) => [key, messages[0]]))); setError(reason instanceof Error ? reason.message : 'Could not save this address.'); }
    finally { setBusy(false); }
  };
  const modalInputClass = 'w-full rounded-xl bg-white border border-[#D5BCA1] px-4 py-2.5 text-[14.5px] text-[#25221F] placeholder:text-[#887D70] outline-none transition-colors focus:border-[#8B5E3C] focus:ring-2 focus:ring-[#8B5E3C]/15 aria-[invalid=true]:border-[#a53e34]';
  const modalLabelClass = 'mb-1.5 block text-[12px] font-medium uppercase tracking-[0.06em] text-[#6E655B]';
  if (inModal) {
    return (
      <form onSubmit={submit} noValidate>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
          <label className="block min-w-0">
            <span className={modalLabelClass}>Full name <span className="text-[#A53737]">*</span></span>
            <input type="text" className={modalInputClass} value={value.fullName} onChange={event => change('fullName', event.target.value)} autoComplete="name" maxLength={100} aria-invalid={!!errors.fullName} />
            {errors.fullName && <small role="alert" className="mt-1 block text-xs text-[#a53e34]">{errors.fullName}</small>}
          </label>
          <label className="block min-w-0">
            <span className={modalLabelClass}>Phone number <span className="text-[#A53737]">*</span></span>
            <input type="tel" className={modalInputClass} value={value.phone} onChange={event => change('phone', event.target.value.replace(/\D/g, '').slice(0, 10))} inputMode="tel" autoComplete="tel-national" maxLength={10} aria-invalid={!!errors.phone} />
            {errors.phone && <small role="alert" className="mt-1 block text-xs text-[#a53e34]">{errors.phone}</small>}
          </label>
          <label className="block min-w-0 sm:col-span-2">
            <span className={modalLabelClass}>Address line 1 <span className="text-[#A53737]">*</span></span>
            <input type="text" className={modalInputClass} value={value.line1} onChange={event => change('line1', event.target.value)} autoComplete="address-line1" maxLength={200} aria-invalid={!!errors.line1} />
            {errors.line1 && <small role="alert" className="mt-1 block text-xs text-[#a53e34]">{errors.line1}</small>}
          </label>
          <label className="block min-w-0 sm:col-span-2">
            <span className={modalLabelClass}>Address line 2 / landmark <em className="ml-1 font-normal normal-case tracking-normal text-[#887D70]">Optional</em></span>
            <input type="text" className={modalInputClass} value={value.line2 ?? ''} onChange={event => change('line2', event.target.value)} autoComplete="address-line2" maxLength={200} />
          </label>
          <label className="block min-w-0">
            <span className={modalLabelClass}>City <span className="text-[#A53737]">*</span></span>
            <input type="text" className={modalInputClass} value={value.city} onChange={event => change('city', event.target.value)} autoComplete="address-level2" maxLength={100} aria-invalid={!!errors.city} />
            {errors.city && <small role="alert" className="mt-1 block text-xs text-[#a53e34]">{errors.city}</small>}
          </label>
          <label className="block min-w-0">
            <span className={modalLabelClass}>State <span className="text-[#A53737]">*</span></span>
            <input type="text" className={modalInputClass} value={value.state} onChange={event => change('state', event.target.value)} autoComplete="address-level1" maxLength={100} aria-invalid={!!errors.state} />
            {errors.state && <small role="alert" className="mt-1 block text-xs text-[#a53e34]">{errors.state}</small>}
          </label>
          <label className="block min-w-0">
            <span className={modalLabelClass}>PIN code <span className="text-[#A53737]">*</span></span>
            <input type="text" className={modalInputClass} value={value.pinCode} onChange={event => change('pinCode', event.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="postal-code" maxLength={6} aria-invalid={!!errors.pinCode} />
            {errors.pinCode && <small role="alert" className="mt-1 block text-xs text-[#a53e34]">{errors.pinCode}</small>}
          </label>
          <label className="block min-w-0">
            <span className={modalLabelClass}>Save as</span>
            <div className="relative">
              <select className={`${modalInputClass} appearance-none pr-10`} value={value.label ?? 'Other'} onChange={event => change('label', event.target.value as AddressInput['label'])}>
                <option>Home</option>
                <option>Office</option>
                <option>Other</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E655B]" aria-hidden="true" />
            </div>
          </label>
          <div className="my-1 pt-1 pb-2 sm:col-span-2">
            <label className="store-address-default !my-0 inline-flex items-center gap-3 py-1.5 cursor-pointer select-none">
              <input type="checkbox" className="h-4 w-4 shrink-0 m-0 rounded border-[#D5BCA1] accent-[#4C341E] cursor-pointer" checked={value.isDefault} onChange={event => change('isDefault', event.target.checked)} />
              <span className="text-sm leading-snug text-[#25221F]">Make this my default address</span>
            </label>
          </div>
        </div>
        {error && <p className="mt-3 text-sm text-[#a13d32]" role="alert">{error}</p>}
        <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-[#E5D6C4]/70 pt-4 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
          <button type="button" onClick={onCancel} disabled={busy} className="w-full whitespace-nowrap rounded-full border border-[#D5BCA1] bg-white px-6 py-2.5 text-[14.5px] font-medium text-[#25221F] transition-colors hover:bg-[#EFE5D8] disabled:opacity-50 sm:w-auto">
            Cancel
          </button>
          <button type="submit" disabled={busy} className="btn-primary-gradient w-full whitespace-nowrap rounded-full px-7 py-2.5 text-[14.5px] font-medium text-white disabled:opacity-50 sm:w-auto">
            {busy ? 'Saving…' : 'Save Address'}
          </button>
        </div>
      </form>
    );
  }
  return <form className="store-address-form" onSubmit={submit} noValidate><h3>{title}</h3><div className="store-address-fields">
    <label>Full name <span>*</span><input value={value.fullName} onChange={event => change('fullName', event.target.value)} autoComplete="name" maxLength={100} aria-invalid={!!errors.fullName}/>{errors.fullName && <small role="alert">{errors.fullName}</small>}</label>
    <label>Phone number <span>*</span><input value={value.phone} onChange={event => change('phone', event.target.value.replace(/\D/g, '').slice(0, 10))} inputMode="tel" autoComplete="tel-national" maxLength={10} aria-invalid={!!errors.phone}/>{errors.phone && <small role="alert">{errors.phone}</small>}</label>
    <label className="store-field-wide">Address line 1 <span>*</span><input value={value.line1} onChange={event => change('line1', event.target.value)} autoComplete="address-line1" maxLength={200} aria-invalid={!!errors.line1}/>{errors.line1 && <small role="alert">{errors.line1}</small>}</label>
    <label className="store-field-wide">Address line 2 / landmark <em>Optional</em><input value={value.line2 ?? ''} onChange={event => change('line2', event.target.value)} autoComplete="address-line2" maxLength={200}/></label>
    <label>City <span>*</span><input value={value.city} onChange={event => change('city', event.target.value)} autoComplete="address-level2" maxLength={100} aria-invalid={!!errors.city}/>{errors.city && <small role="alert">{errors.city}</small>}</label>
    <label>State <span>*</span><input value={value.state} onChange={event => change('state', event.target.value)} autoComplete="address-level1" maxLength={100} aria-invalid={!!errors.state}/>{errors.state && <small role="alert">{errors.state}</small>}</label>
    <label>PIN code <span>*</span><input value={value.pinCode} onChange={event => change('pinCode', event.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="postal-code" maxLength={6} aria-invalid={!!errors.pinCode}/>{errors.pinCode && <small role="alert">{errors.pinCode}</small>}</label>
    <label>Save as <div className="relative mt-[7px]"><select className="!mt-0 appearance-none pl-4 pr-10" value={value.label ?? 'Other'} onChange={event => change('label', event.target.value as AddressInput['label'])}><option>Home</option><option>Office</option><option>Other</option></select><ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E655B]" aria-hidden="true" /></div></label>
  </div><div className="my-2 pt-1 pb-2"><label className="store-address-default !my-0 inline-flex items-center gap-3 py-1.5 cursor-pointer select-none"><input type="checkbox" className="h-4 w-4 shrink-0 m-0 rounded border-[#D5BCA1] accent-[#4C341E] cursor-pointer" checked={value.isDefault} onChange={event => change('isDefault', event.target.checked)}/><span className="text-sm leading-snug text-[#25221F]">Make this my default address</span></label></div>{error && <p className="store-form-error" role="alert">{error}</p>}<div className="store-address-form-actions"><StoreCTA type="submit" className="btn-primary-gradient" disabled={busy}>{busy ? 'Saving…' : 'Save address'}</StoreCTA><StoreCTA variant="secondary" onClick={onCancel} disabled={busy}>Cancel</StoreCTA></div></form>;
}
