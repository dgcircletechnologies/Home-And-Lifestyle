import { api } from '../../lib/api';

export type NewsletterSubscriberRow = {
  id: string;
  email: string;
  source: string;
  isSubscribed: boolean;
  subscribedAt: string;
  unsubscribedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AdminNewsletterResponse = {
  items: NewsletterSubscriberRow[];
  stats: {
    total: number;
    active: number;
    unsubscribed: number;
  };
};

export const adminNewsletterService = {
  list: () => api<AdminNewsletterResponse>('admin/newsletter/subscribers'),
  activeCount: () => api<{ count: number }>('admin/newsletter/active-count'),
};
