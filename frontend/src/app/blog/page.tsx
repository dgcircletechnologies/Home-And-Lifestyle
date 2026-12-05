import type { Metadata } from 'next';
import { BlogListPage } from '../../features/store/blog-list-page';

export const metadata: Metadata = {
  title: 'The Journal | Home & Lifestyle',
  description: 'Notes on warm interiors, everyday rituals, and caring for crafted pieces.',
};

export default function BlogRoute() {
  return <BlogListPage />;
}
