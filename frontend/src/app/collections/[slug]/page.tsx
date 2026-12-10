import { Suspense } from 'react';
import { ShopAllPage } from '../../../features/store/shop-all-page';
export default async function CollectionPage({params}:{params:Promise<{slug:string}>}) { const {slug}=await params; return <Suspense fallback={<p>Finding pieces…</p>}><ShopAllPage key={slug} collectionSlug={slug}/></Suspense>; }
