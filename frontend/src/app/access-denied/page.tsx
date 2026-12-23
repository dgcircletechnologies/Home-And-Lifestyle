import { StoreItalicLastWord } from '../../components/editorial-heading';
import Link from 'next/link';
export default function Denied() { return <section><h1 className="store-editorial-title"><StoreItalicLastWord text="Access Denied"/></h1><p>Your account does not have access to this area.</p><Link href="/">Back home</Link></section>; }
