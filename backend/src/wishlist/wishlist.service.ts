import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { StorefrontService } from '../storefront/storefront.service';

@Injectable()
export class WishlistService {
  constructor(private readonly db: PrismaService, private readonly storefront: StorefrontService) {}

  async get(userId: string) {
    const rows = await this.db.wishlistItem.findMany({ where: { userId }, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], select: { productId: true, createdAt: true, product: { select: { slug: true } } } });
    const items = await Promise.all(rows.map(async row => {
      try { return { productId: row.productId, createdAt: row.createdAt, product: await this.storefront.product(row.product.slug) }; }
      catch (error) { if (error instanceof NotFoundException) return null; throw error; }
    }));
    return { items: items.filter(item => item !== null) };
  }

  async add(userId: string, productId: string) {
    const product = await this.db.product.findUnique({ where: { id: productId }, select: { slug: true } });
    if (!product) throw new NotFoundException('Product not found.');
    await this.storefront.product(product.slug);
    await this.db.wishlistItem.upsert({ where: { userId_productId: { userId, productId } }, create: { userId, productId }, update: {} });
    return this.get(userId);
  }

  async remove(userId: string, productId: string) {
    await this.db.wishlistItem.deleteMany({ where: { userId, productId } });
    return this.get(userId);
  }

  async merge(userId: string, productIds: string[]) {
    const unique = [...new Set(productIds)];
    const products = await this.db.product.findMany({ where: { id: { in: unique }, status: 'PUBLISHED' }, select: { id: true, slug: true } });
    const visible = (await Promise.all(products.map(async product => {
      try { await this.storefront.product(product.slug); return product.id; }
      catch (error) { if (error instanceof NotFoundException) return null; throw error; }
    }))).filter((id): id is string => id !== null);
    if (visible.length) await this.db.wishlistItem.createMany({ data: visible.map(productId => ({ userId, productId })), skipDuplicates: true });
    return this.get(userId);
  }
}
