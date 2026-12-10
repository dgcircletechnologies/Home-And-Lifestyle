import { apiClient } from './apiClient';

export type NewsletterSubscribeResponse = {
  subscribed: boolean;
  alreadySubscribed: boolean;
  message: string;
};

export async function subscribeNewsletter(email: string): Promise<NewsletterSubscribeResponse> {
  return apiClient<NewsletterSubscribeResponse>('newsletter/subscribe', {
    method: 'POST',
    auth: false,
    body: {
      email: email.trim().toLowerCase(),
      source: 'app',
    },
  });
}

export const newsletterService = {
  subscribe: subscribeNewsletter,
};
