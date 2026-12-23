import { StoreItalicLastWord } from '../components/editorial-heading';
import Link from 'next/link';
export default function NotFound() { return <section><h1 className="store-editorial-title"><StoreItalicLastWord text="Page Not Found"/></h1><Link href="/">Back home</Link></section>; }
