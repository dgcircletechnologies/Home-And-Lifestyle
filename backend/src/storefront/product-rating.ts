import type { PrismaService } from '../prisma.service';

export type RatingSummary = { averageRating: number | null; reviewCount: number };

/** Batch-loads approved, non-trashed review averages and counts for product cards. */
export async function productRatingSummaryMap(
  db: PrismaService,
  productIds: string[],
): Promise<Map<string, RatingSummary>> {
  const uniqueIds = [...new Set(productIds)];
  if (!uniqueIds.length) return new Map();

  const rows = await db.review.groupBy({
    by: ['productId'],
    where: { productId: { in: uniqueIds }, moderationStatus: 'APPROVED', trashedAt: null },
    _avg: { rating: true },
    _count: { rating: true },
  });

  return new Map(
    rows.map(row => {
      const reviewCount = row._count.rating;
      const avg = row._avg.rating;
      return [
        row.productId,
        reviewCount > 0 && avg !== null
          ? { averageRating: Number(avg.toFixed(1)), reviewCount }
          : { averageRating: null, reviewCount: 0 },
      ];
    }),
  );
}
