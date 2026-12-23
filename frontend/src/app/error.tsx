"use client";
import { StoreItalicLastWord } from '../components/editorial-heading';
export default function ErrorPage({ reset }: { reset: () => void }) { return <section><h1 className="store-editorial-title"><StoreItalicLastWord text="Something Went Wrong"/></h1><button onClick={reset}>Try again</button></section>; }
