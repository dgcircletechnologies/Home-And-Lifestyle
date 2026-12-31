'use client';

import { BrandLoader } from '../../../../components/branded-loader';
import { useReportPageLoading } from '../../../../components/page-load-context';

export default function Loading() {
  useReportPageLoading(true);
  return <BrandLoader fullScreen />;
}
