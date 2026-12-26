import { Suspense } from 'react';
import { ShopAllPage } from '../../features/store/shop-all-page';
import { FullScreenSuspenseFallback } from '../../components/page-load-context';
export default function Shop() { return <Suspense fallback={<FullScreenSuspenseFallback />}><ShopAllPage /></Suspense>; }
