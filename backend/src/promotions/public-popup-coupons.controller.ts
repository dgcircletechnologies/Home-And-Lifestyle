import { Controller, Get, Query } from '@nestjs/common';
import { Public } from '../auth/access';
import { PrismaService } from '../prisma.service';

@Public()
@Controller('coupons')
export class PublicPopupCouponsController {
  constructor(private readonly db: PrismaService) {}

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
  async available(@Query('cartTotal') cartTotalParam?: string) {
    const now = new Date();
    const parsedTotal = Number(cartTotalParam);
    const cartTotalRupees = Number.isFinite(parsedTotal) && parsedTotal >= 0 ? parsedTotal : 0;
    const cartTotalPaise = Math.round(cartTotalRupees * 100);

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
          amountPaise: true,
          percentBasisPoints: true,
          endsAt: true,
          product: { select: { name: true, slug: true } },
          category: { select: { name: true, slug: true } },
        },
        orderBy: [{ id: 'asc' }],
      }),
    ]);

    const coupons = couponRows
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

    const autoOffers = promotionRows.map(promo => {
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
