import { BookOpen, Boxes, CreditCard, FileText, FolderTree, Images, LayoutDashboard, Mail, Package, RotateCcw, Settings, Share2, ShoppingBag, Users } from 'lucide-react';
export const adminNavigation = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard, exact: true },
  { label: 'Catalogue', href: '/admin/categories', icon: FolderTree },
  { label: 'Products', href: '/admin/products', icon: Package },
  { label: 'Hero Slides', href: '/admin/hero-slides', icon: Images },
  { label: 'Customers', href: '/admin/customers', icon: Users },
  { label: 'Orders', href: '/admin/orders', icon: ShoppingBag },
  { label: 'Returns', href: '/admin/returns', icon: RotateCcw },
  { label: 'Payments', href: '/admin/payments', icon: CreditCard },
  { label: 'Promotions', href: '/admin/promotions', icon: Boxes },
  { label: 'Newsletter', href: '/admin/newsletter', icon: Mail },
  { label: 'Reviews', href: '/admin/reviews', icon: FileText },
  { label: 'Blogs', href: '/admin/blogs', icon: BookOpen },
  { label: 'Social Links', href: '/admin/social-links', icon: Share2 },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
];
