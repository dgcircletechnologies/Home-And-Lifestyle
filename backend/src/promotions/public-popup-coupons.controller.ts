import { Controller, Get } from '@nestjs/common';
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
        showInPopup: true, lifecycle: 'PUBLISHED', enabled: true,
        AND: [
          { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
          { OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] },
        ],
      },
      select: {
        id: true, code: true, kind: true, amountPaise: true,
        percentBasisPoints: true, minimumCartPaise: true, expiresAt: true,
        usageLimit: true, _count: { select: { redemptions: true } },
      },
      orderBy: [{ id: 'asc' }],
    });
    return rows.filter(row => row.usageLimit == null || row._count.redemptions < row.usageLimit).map(row => ({
      id: row.id, code: row.code,
      title: row.kind === 'FIXED'
        ? `Save ₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format((row.amountPaise ?? 0) / 100)} on your next order.`
        : `Your ${(row.percentBasisPoints ?? 0) / 100}% discount is waiting.`,
      discountType: row.kind,
      discountValue: row.kind === 'FIXED' ? (row.amountPaise ?? 0) / 100 : (row.percentBasisPoints ?? 0) / 100,
      minOrderAmount: row.minimumCartPaise == null ? null : row.minimumCartPaise / 100,
      expiresAt: row.expiresAt,
    })).filter(row => row.discountValue > 0);
  }
}
