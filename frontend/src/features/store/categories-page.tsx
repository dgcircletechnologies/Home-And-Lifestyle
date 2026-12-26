'use client';
import { StoreItalicLastWord } from '../../components/editorial-heading';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { StoreBreadcrumb } from '../../components/store-breadcrumb';
import { useReportPageLoading } from '../../components/page-load-context';
import { catalog, uniqueCategoryRows, type StoreCategory, type StoreOffer } from './catalog';
import { offerBadge } from './home-offers';
import { CategoryTile } from './storefront-ui';

export function CategoriesPage() {
  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const [offers, setOffers] = useState<StoreOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useReportPageLoading(loading);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    Promise.all([catalog.categories(), catalog.offers().catch(() => [] as StoreOffer[])])
      .then(([cats, activeOffers]) => {
        setCategories(uniqueCategoryRows(cats));
        setOffers(activeOffers);
      })
      .catch(() => setError('We could not load categories right now. Please try again.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let live = true;
    Promise.all([catalog.categories(), catalog.offers().catch(() => [] as StoreOffer[])])
      .then(([cats, activeOffers]) => {
        if (!live) return;
        setCategories(uniqueCategoryRows(cats));
        setOffers(activeOffers);
      })
      .catch(() => {
        if (live) setError('We could not load categories right now. Please try again.');
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, []);

  const categoryOffers = new Map(
    offers.filter(offer => offer.targetType === 'CATEGORY').map(offer => [offer.targetId, offer]),
  );

  return (
    <div className="store-browse store-categories-page">
      <div className="store-browse-intro">
        <StoreBreadcrumb current="Categories" />
        <h1 className="store-editorial-title">Categories</h1>
        <p>Explore curated collections for every room and corner of your home.</p>
      </div>

      {loading ? (
        <div className="store-categories-grid" role="status" aria-label="Loading categories">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="store-category-skeleton" aria-hidden="true" />
          ))}
        </div>
      ) : error ? (
        <div className="store-empty" role="alert">
          <h2 className="store-section-emphasis"><StoreItalicLastWord text="Unable To Load Categories"/></h2>
          <p>{error}</p>
          <button type="button" className="store-home-cta" onClick={load}>
            Try again
          </button>
        </div>
      ) : categories.length > 0 ? (
        <div className="store-categories-grid">
          {categories.map(category => (
            <CategoryTile
              key={category.id}
              category={category}
              showCta={false}
              offerLabel={categoryOffers.get(category.id) ? offerBadge(categoryOffers.get(category.id)!) : undefined}
            />
          ))}
        </div>
      ) : (
        <div className="store-empty">
          <h2 className="store-section-emphasis"><StoreItalicLastWord text="No Categories Available Yet."/></h2>
          <p>Check back soon or browse everything currently in the shop.</p>
          <Link href="/shop" className="store-home-cta">
            Browse Shop All
          </Link>
        </div>
      )}
    </div>
  );
}
