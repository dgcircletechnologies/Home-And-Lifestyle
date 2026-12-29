import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { PrismaService } from './prisma.service';
import { ShopService } from './storefront/shop.service';
import { StorefrontService } from './storefront/storefront.service';

// Fixed IDs and create-only writes make this local demo seed repeatable.
const fixtures = [
  { id: '82166051-3456-4f60-8a06-200000000001', slug: 'komorebi-fluted-brass-wall-sconce', tag: 'New Arrival', title: 'Komorebi Brass Sconce', description: 'A warm glow for quiet corners.' },
  { id: '82166051-3456-4f60-8a06-200000000002', slug: 'kyoto-stoneware-dinner-set', tag: 'Bestseller', title: 'Kyoto Stoneware Set', description: 'Gather around something lovely.' },
  { id: '82166051-3456-4f60-8a06-200000000003', slug: 'brutalist-solid-teak-coffee-table', tag: 'Limited Offer', title: 'Solid Teak Coffee Table', description: 'A bold centrepiece with natural warmth.' },
  { id: '82166051-3456-4f60-8a06-200000000004', slug: 'cobalt-sculptural-wave-vase', tag: 'New Arrival', title: 'Cobalt Wave Vase', description: 'A vivid shape for everyday styling.' },
  { id: '82166051-3456-4f60-8a06-200000000005', slug: 'sunday-waffle-linen-throw-blanket', tag: 'Bestseller', title: 'Sunday Linen Throw', description: 'Soft texture for slower afternoons.' },
] as const;

async function main() {
  if (process.env.NODE_ENV === 'production') throw new Error('Sample hero slides can only be seeded outside production.');
  const db = new PrismaService();
  const storefront = new StorefrontService(db, new ShopService(db));
  try {
    const existing = await db.heroSlide.findMany({ select: { id: true, ctaHref: true, imageUrl: true, tag: true, pricePaise: true, mobileImageUrl: true, isActive: true, position: true } });
    const complete = existing.filter(slide => slide.isActive && slide.imageUrl && slide.mobileImageUrl && slide.tag && slide.pricePaise);
    const occupied = new Set(existing.map(slide => slide.ctaHref));
    const ids = new Set(existing.map(slide => slide.id));
    let needed = Math.max(0, 3 - complete.length);
    let added = 0;
    for (const fixture of fixtures) {
      if (!needed) break;
      const href = `/products/${fixture.slug}`;
      if (ids.has(fixture.id) || occupied.has(href)) continue;
      const product = await storefront.product(fixture.slug);
      const imageUrl = product.primaryImage?.url ?? product.image?.url;
      if (!imageUrl?.startsWith('/images/studio/') || !existsSync(resolve(process.cwd(), '../frontend/public', imageUrl.slice(1)))) {
        throw new Error(`Missing repository image for ${fixture.slug}.`);
      }
      if (!product.minPricePaise || product.minPricePaise % 100 !== 0) throw new Error(`Whole-INR price unavailable for ${fixture.slug}.`);
      await db.heroSlide.create({ data: {
        id: fixture.id, title: fixture.title, description: fixture.description, tag: fixture.tag,
        pricePaise: product.minPricePaise, imageUrl, mobileImageUrl: imageUrl,
        ctaLabel: 'Shop Now', ctaHref: href, position: Math.max(-1, ...existing.map(slide => slide.position)) + added + 1,
        isActive: true,
      } });
      occupied.add(href); ids.add(fixture.id); added++; needed--;
      console.log(`Added: ${fixture.title} — ₹${product.minPricePaise / 100}`);
    }
    if (needed) throw new Error(`Only ${3 - needed} complete active hero slides are available; no existing slide was changed.`);
    console.log(`Hero sample slides added: ${added}; complete active slides: ${complete.length + added}.`);
  } finally { await db.$disconnect(); }
}

void main().catch(error => { console.error(error instanceof Error ? error.message : 'Hero sample seed failed.'); process.exitCode = 1; });
