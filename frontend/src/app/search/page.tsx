import { redirect } from 'next/navigation';

export default async function SearchPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const values = await searchParams;
  const next = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (key === 'q') continue;
    const item = Array.isArray(value) ? value[0] : value;
    if (item) next.set(key, item);
  }
  const q = Array.isArray(values.q) ? values.q[0] : values.q;
  if (q && !next.has('search')) next.set('search', q.trim().replace(/\s+/gu, ' '));
  redirect(`/shop${next.size ? `?${next}` : ''}`);
}
