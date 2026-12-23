import { BadRequestException, Controller, Get, Query, Req } from '@nestjs/common';
import type { Request } from 'express';
import { Public } from '../auth/access';
import { AuthService } from '../auth/auth.service';
import { CartService } from '../cart/cart.service';
import { PrismaService } from '../prisma.service';

@Public()
@Controller('coupons')
export class PublicPopupCouponsController {
  constructor(private readonly db: PrismaService, private readonly cart: CartService, private readonly auth: AuthService) {}

  @Get('popup')
  async list() {
    const now = new Date();
    const rows = await this.db.coupon.findMany({
      where: {
        showInPopup: true,
        lifecycle: 'PUBLISHED',
        enabled: true,
        AND: [
          { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
          { OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] },
        ],
      },
      select: {
        id: true,
        code: true,
        kind: true,
        amountPaise: true,
        percentBasisPoints: true,
        minimumCartPaise: true,
        expiresAt: true,
        usageLimit: true,
        _count: { select: { redemptions: true } },
      },
      orderBy: [{ id: 'asc' }],
    });
    return rows
      .filter(row => row.usageLimit == null || row._count.redemptions < row.usageLimit)
      .map(row => ({
        id: row.id,
        code: row.code,
        title:
          row.kind === 'FIXED'
            ? `Save ₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format((row.amountPaise ?? 0) / 100)} on your next order.`
            : `Your ${(row.percentBasisPoints ?? 0) / 100}% discount is waiting.`,
        discountType: row.kind,
        discountValue: row.kind === 'FIXED' ? (row.amountPaise ?? 0) / 100 : (row.percentBasisPoints ?? 0) / 100,
        minOrderAmount: row.minimumCartPaise == null ? null : row.minimumCartPaise / 100,
        expiresAt: row.expiresAt,
      }))
      .filter(row => row.discountValue > 0);
  }

  @Get('available')
  async available(@Query('cartTotal') cartTotalParam?: string, @Query('variantId') variantId?: string, @Query('quantity') quantityParam?: string, @Req() request?: Request) {
    const now = new Date();
    const parsedTotal = Number(cartTotalParam);
    const cartTotalRupees = Number.isFinite(parsedTotal) && parsedTotal >= 0 ? parsedTotal : 0;
    let cartTotalPaise = Math.round(cartTotalRupees * 100);
    if (variantId && (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(variantId) || !/^[1-9][0-9]*$/.test(quantityParam ?? '') || Number(quantityParam) > 1000000)) throw new BadRequestException('Choose a valid direct-buy item and quantity.');
    const directItems = variantId ? [{ variantId, quantity: Number(quantityParam) }] : null;
    const token = request?.headers.authorization?.startsWith('Bearer ') ? request.headers.authorization.slice(7) : null;
    const user = token ? await this.auth.resolve(token).catch(() => null) : null;
    const customerId = user?.role === 'CUSTOMER' ? (await this.db.user.findUnique({ where: { id: user.id }, select: { customerId: true } }))?.customerId : null;
    const directQuote = directItems ? await this.cart.preview(directItems, undefined, customerId) : null;
    if (directQuote) cartTotalPaise = directQuote.subtotalPaise - directQuote.automaticDiscountPaise;

    const [couponRows, promotionRows] = await Promise.all([
      this.db.coupon.findMany({
        where: {
          showInOffersSection: true,
          lifecycle: 'PUBLISHED',
          enabled: true,
          AND: [
            { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
            { OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] },
          ],
        },
        select: {
          id: true,
          name: true,
          code: true,
          scope: true,
          appliesTo: true,
          kind: true,
          amountPaise: true,
          percentBasisPoints: true,
          minimumCartPaise: true,
          maximumDiscountPaise: true,
          expiresAt: true,
          usageLimit: true,
          _count: { select: { redemptions: true } },
        },
        orderBy: [{ id: 'asc' }],
      }),
      this.db.promotion.findMany({
        where: {
          lifecycle: 'PUBLISHED',
          enabled: true,
          AND: [
            { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
            { OR: [{ endsAt: null }, { endsAt: { gt: now } }] },
          ],
        },
        select: {
          id: true,
          name: true,
          kind: true,
          productId: true,
          categoryId: true,
          amountPaise: true,
          percentBasisPoints: true,
          endsAt: true,
          product: { select: { name: true, slug: true } },
          category: { select: { name: true, slug: true } },
        },
        orderBy: [{ id: 'asc' }],
      }),
    ]);

    let coupons = couponRows
      .filter(row => row.usageLimit == null || row._count.redemptions < row.usageLimit)
      .map(row => {
        const minPaise = row.minimumCartPaise ?? 0;
        const eligible = cartTotalPaise >= minPaise;
        const basisPaise = eligible ? cartTotalPaise : minPaise;

        let rawSavingsPaise =
          row.kind === 'FIXED'
            ? row.amountPaise ?? 0
            : Math.floor((basisPaise * (row.percentBasisPoints ?? 0) + 5000) / 10000);

        if (row.maximumDiscountPaise != null && row.maximumDiscountPaise > 0) {
          rawSavingsPaise = Math.min(rawSavingsPaise, row.maximumDiscountPaise);
        }
        if (basisPaise > 0) {
          rawSavingsPaise = Math.min(rawSavingsPaise, basisPaise);
        }

        const estimatedSavings = Math.max(0, Math.round(rawSavingsPaise / 100));
        const shortfallAmount = eligible
          ? 0
          : Math.max(1, Math.ceil((minPaise - cartTotalPaise) / 100));
        const discountValue =
          row.kind === 'FIXED' ? Math.round((row.amountPaise ?? 0) / 100) : (row.percentBasisPoints ?? 0) / 100;
        const minOrderValue = row.minimumCartPaise == null ? null : Math.round(row.minimumCartPaise / 100);

        const subtitle =
          row.kind === 'FIXED'
            ? `Flat ₹${new Intl.NumberFormat('en-IN').format(discountValue)} off${minOrderValue ? ` on orders above ₹${new Intl.NumberFormat('en-IN').format(minOrderValue)}` : ''}`
            : `Extra ${discountValue}% off${row.maximumDiscountPaise ? ` up to ₹${new Intl.NumberFormat('en-IN').format(Math.round(row.maximumDiscountPaise / 100))}` : ''}${minOrderValue ? ` on orders above ₹${new Intl.NumberFormat('en-IN').format(minOrderValue)}` : ''}`;

        return {
          id: row.id,
          code: row.code,
          name: row.name,
          subtitle,
          scope: row.scope,
          appliesTo: row.appliesTo,
          discountType: row.kind,
          discountValue,
          minOrderValue,
          maxDiscount: row.maximumDiscountPaise == null ? null : Math.round(row.maximumDiscountPaise / 100),
          expiresAt: row.expiresAt,
          eligible,
          estimatedSavings,
          shortfallAmount,
        };
      })
      .filter(row => row.discountValue > 0)
      .sort((a, b) => {
        if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
        if (a.eligible) return b.estimatedSavings - a.estimatedSavings || a.code.localeCompare(b.code);
        return a.shortfallAmount - b.shortfallAmount || b.estimatedSavings - a.estimatedSavings;
      });

    if (directItems && directQuote) {
      const minimums = new Map(couponRows.map(row => [row.code, row.minimumCartPaise ?? 0]));
      coupons = await Promise.all(coupons.map(async coupon => {
        const quote = await this.cart.preview(directItems, coupon.code, customerId);
        const eligible = Boolean(quote.coupon?.valid);
        const shortfallAmount = Math.max(0, Math.ceil(((minimums.get(coupon.code) ?? 0) - cartTotalPaise) / 100));
        return { ...coupon, eligible, estimatedSavings: eligible ? Math.round(quote.couponDiscountPaise / 100) : 0, shortfallAmount, lockedReason: !eligible && !shortfallAmount ? quote.coupon?.message : undefined };
      }));
      coupons.sort((a, b) => Number(b.eligible) - Number(a.eligible) || (a.eligible ? b.estimatedSavings - a.estimatedSavings : a.shortfallAmount - b.shortfallAmount) || a.code.localeCompare(b.code));
    }

    let applicablePromotions = promotionRows;
    if (directQuote?.items[0]?.product) {
      const productId = directQuote.items[0].product.id;
      const [links, categories] = await Promise.all([
        this.db.productCategory.findMany({ where: { productId }, select: { categoryId: true } }),
        this.db.category.findMany({ select: { id: true, parentId: true } }),
      ]);
      const parents = new Map(categories.map(category => [category.id, category.parentId]));
      const applicableCategories = new Set<string>();
      for (const link of links) { let current: string | null | undefined = link.categoryId; while (current) { applicableCategories.add(current); current = parents.get(current); } }
      applicablePromotions = promotionRows.filter(promo => promo.productId === productId || (promo.categoryId && applicableCategories.has(promo.categoryId)));
    }
    const autoOffers = applicablePromotions.map(promo => {
      const value =
        promo.kind === 'FIXED' ? Math.round((promo.amountPaise ?? 0) / 100) : (promo.percentBasisPoints ?? 0) / 100;
      const targetLabel = promo.product
        ? `on ${promo.product.name}`
        : promo.category
          ? `on ${promo.category.name}`
          : 'automatically';
      return {
        id: promo.id,
        name: promo.name,
        discountType: promo.kind,
        discountValue: value,
        headline:
          promo.kind === 'FIXED'
            ? `Save ₹${new Intl.NumberFormat('en-IN').format(value)} ${targetLabel}`
            : `${value}% off ${targetLabel}`,
        endsAt: promo.endsAt,
      };
    });

    return { coupons, autoOffers };
  }
}
