import { Suspense } from 'react';
import { ShopAllPage } from '../../../features/store/shop-all-page';
import { FullScreenSuspenseFallback } from '../../../components/page-load-context';
export default async function CategoryPage({params}:{params:Promise<{slug:string}>}) { const {slug}=await params; return <Suspense fallback={<FullScreenSuspenseFallback />}><ShopAllPage key={slug} categorySlug={slug}/></Suspense>; }
