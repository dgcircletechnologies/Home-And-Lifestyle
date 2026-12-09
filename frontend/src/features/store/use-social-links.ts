'use client';

import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import type { SocialPlatform } from '../admin/social-links';

export type PublicSocialLink = {
  id: string;
  platform: SocialPlatform;
  url: string;
  sortOrder: number;
};

export function useSocialLinks() {
  const [links, setLinks] = useState<PublicSocialLink[]>([]);

  useEffect(() => {
    let live = true;
    const refresh = () => {
      void api<PublicSocialLink[]>('social-links')
        .then((value) => {
          if (live && Array.isArray(value)) setLinks(value);
        })
        .catch(() => undefined);
    };
    refresh();
    window.addEventListener('store:social-links-updated', refresh);
    return () => {
      live = false;
      window.removeEventListener('store:social-links-updated', refresh);
    };
  }, []);

  return links;
}
