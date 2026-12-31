import { StoreItalicLastWord } from '../../components/editorial-heading';
import Link from 'next/link';
export default function Denied() {
  return (
    <section className="mx-auto flex min-h-[60vh] w-full max-w-lg flex-col justify-center px-4 py-12 text-center">
      <h1 className="store-editorial-title"><StoreItalicLastWord text="Access Denied"/></h1>
      <p className="store-type-body mt-3">Your account does not have access to this area.</p>
      <Link href="/" className="mt-6 inline-flex min-h-11 items-center justify-center self-center px-6 py-2.5 font-semibold">Back home</Link>
    </section>
  );
}
