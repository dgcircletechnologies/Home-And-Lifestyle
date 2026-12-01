import type { Metadata } from 'next';
import { CategoriesPage } from '../../features/store/categories-page';

export const metadata: Metadata = {
  title: 'Categories | Home & Lifestyle',
  description: 'Explore all curated home decor, lighting, kitchen, and lifestyle categories.',
};

export default function CategoriesRoutePage() {
  return <CategoriesPage />;
}
