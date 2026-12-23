import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import type { Prisma, ReturnStatus } from '../../generated/prisma/client';
import { CategoryImageService, categoryImageConfig } from '../categories/category-image.service';
import { PrismaService } from '../prisma.service';
import { ReturnMailService } from './return-mail.service';
import type {
  AdminReturnsQuery,
  CreateReturnInput,
  UpdateReturnStatusInput,
} from './returns.dto';

const ALLOWED_TRANSITIONS: Record<ReturnStatus, ReturnStatus[]> = {
  REQUESTED: ['APPROVED', 'REJECTED'],
  APPROVED: ['PICKUP_SCHEDULED', 'ITEM_RECEIVED'],
  PICKUP_SCHEDULED: ['ITEM_RECEIVED'],
  ITEM_RECEIVED: ['COMPLETED'],
  COMPLETED: [],
  REJECTED: [],
  CANCELLED: [],
};

const ALL_STATUSES: ReturnStatus[] = [
  'REQUESTED',
  'APPROVED',
  'PICKUP_SCHEDULED',
  'ITEM_RECEIVED',
  'COMPLETED',
  'REJECTED',
  'CANCELLED',
];

const returnWindowDays = () => {
  const parsed = Number(process.env.RETURN_WINDOW_DAYS ?? 7);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 7;
};

const roundWholeInrPaise = (paise: number) => Math.max(0, Math.round(paise / 100) * 100);

const generateReturnNumber = () => {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const suffix = randomBytes(2).toString('hex').toUpperCase();
  return `RET-${y}${m}${d}-${suffix}`;
};

const safeAddress = (value: unknown) => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const source = value as Record<string, unknown>;
  return Object.fromEntries(
    ['recipient', 'line1', 'line2', 'city', 'state', 'pinCode', 'countryCode', 'phone']
      .filter(key => typeof source[key] === 'string')
      .map(key => [key, source[key]]),
  );
};

const lineImage = (optionsSnapshot: unknown): { url: string; altText: string | null } | null => {
  if (!optionsSnapshot || typeof optionsSnapshot !== 'object') return null;
  const img = (optionsSnapshot as Record<string, unknown>).image;
  if (!img || typeof img !== 'object') return null;
  const url = (img as Record<string, unknown>).url;
  if (typeof url !== 'string' || !url) return null;
  const altText = (img as Record<string, unknown>).altText;
  return { url, altText: typeof altText === 'string' ? altText : null };
};

@Injectable()
export class ReturnsService {
  constructor(
    private readonly db: PrismaService,
    private readonly mail: ReturnMailService,
    private readonly images: CategoryImageService,
  ) {}

  private async ownerCustomerId(userId: string) {
    const user = await this.db.user.findUnique({
      where: { id: userId },
      select: { customerId: true },
    });
    if (!user?.customerId) throw new NotFoundException('Customer account not found.');
    return user.customerId;
  }

  private deliveredTimestamp(order: {
    deliveredAt?: Date | null;
    updatedAt: Date;
    shipments: Array<{ deliveredAt: Date | null }>;
  }): Date {
    if (order.deliveredAt) return order.deliveredAt;
    const deliveredDates = order.shipments
      .map(s => s.deliveredAt)
      .filter((d): d is Date => d instanceof Date);
    if (deliveredDates.length > 0) {
      return new Date(Math.max(...deliveredDates.map(d => d.getTime())));
    }
    return order.updatedAt;
  }

  private effectiveLinePaidPaise(
    order: { subtotalPaise: number; discountPaise: number; lines: Array<{ id: string; totalPaise: number }> },
    lineId: string,
  ): number {
    const line = order.lines.find(l => l.id === lineId);
    if (!line) return 0;
    const linesSum = order.lines.reduce((sum, l) => sum + l.totalPaise, 0);
    const merchandiseNet = Math.max(0, order.subtotalPaise - order.discountPaise);
    if (linesSum > merchandiseNet && linesSum > 0) {
      return Math.round((line.totalPaise * merchandiseNet) / linesSum);
    }
    return line.totalPaise;
  }

  private presentReturn(
    row: Prisma.ReturnRequestGetPayload<{
      include: {
        items: {
          include: {
            orderLine: {
              select: {
                id: true;
                productName: true;
                variantName: true;
                sku: true;
                quantity: true;
                unitPricePaise: true;
                totalPaise: true;
                optionsSnapshot: true;
              };
            };
          };
        };
      };
    }>,
  ) {
    return {
      id: row.id,
      returnNumber: row.returnNumber,
      orderId: row.orderId,
      status: row.status,
      reason: row.reason,
      description: row.description,
      preferredResolution: row.preferredResolution,
      refundAmountPaise: row.refundAmountPaise,
      images: row.images,
      adminNote: row.adminNote,
      pickupDate: row.pickupDate,
      refundReference: row.refundReference,
      itemsRestocked: row.itemsRestocked,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      approvedAt: row.approvedAt,
      pickupScheduledAt: row.pickupScheduledAt,
      receivedAt: row.receivedAt,
      completedAt: row.completedAt,
      rejectedAt: row.rejectedAt,
      cancelledAt: row.cancelledAt,
      items: row.items.map(item => ({
        id: item.id,
        orderItemId: item.orderLineId,
        quantity: item.quantity,
        productName: item.orderLine.productName,
        variantName: item.orderLine.variantName,
        sku: item.orderLine.sku,
        image: lineImage(item.orderLine.optionsSnapshot),
      })),
    };
  }

  async uploadProofPhoto(userId: string, orderId: string, file: Express.Multer.File) {
    const customerId = await this.ownerCustomerId(userId);
    const order = await this.db.order.findFirst({
      where: { id: orderId, customerId },
      select: { id: true, status: true },
    });
    if (!order) throw new NotFoundException('Order not found.');
    if (order.status !== 'DELIVERED') {
      throw new BadRequestException('Proof photos can only be uploaded for delivered orders.');
    }
    const uploaded = await this.images.upload(file, 'category');
    return { url: uploaded.url, publicId: uploaded.publicId };
  }

  async getOrderReturns(userId: string, orderId: string) {
    const customerId = await this.ownerCustomerId(userId);
    const order = await this.db.order.findFirst({
      where: { id: orderId, customerId },
      include: {
        lines: { orderBy: { id: 'asc' } },
        shipments: { select: { deliveredAt: true } },
        returnRequests: {
          include: {
            items: {
              include: {
                orderLine: {
                  select: {
                    id: true,
                    productName: true,
                    variantName: true,
                    sku: true,
                    quantity: true,
                    unitPricePaise: true,
                    totalPaise: true,
                    optionsSnapshot: true,
                  },
                },
              },
            },
          },
          orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        },
      },
    });
    if (!order) throw new NotFoundException('Order not found.');

    const windowDays = returnWindowDays();
    const deliveredAt = this.deliveredTimestamp(order);
    const deadline = new Date(deliveredAt.getTime() + windowDays * 86_400_000);
    const withinWindow = Date.now() <= deadline.getTime();

    const committedByLine = new Map<string, number>();
    for (const req of order.returnRequests) {
      if (req.status === 'REJECTED' || req.status === 'CANCELLED') continue;
      for (const item of req.items) {
        committedByLine.set(item.orderLineId, (committedByLine.get(item.orderLineId) ?? 0) + item.quantity);
      }
    }

    const returnableItems = order.lines.map(line => {
      const committed = committedByLine.get(line.id) ?? 0;
      const returnableQuantity = Math.max(0, line.quantity - committed);
      const effectiveLinePaid = this.effectiveLinePaidPaise(order, line.id);
      const unitRefundPaise = roundWholeInrPaise(effectiveLinePaid / Math.max(1, line.quantity));
      return {
        orderItemId: line.id,
        productName: line.productName,
        variantName: line.variantName,
        sku: line.sku,
        image: lineImage(line.optionsSnapshot),
        orderedQuantity: line.quantity,
        committedReturnQuantity: committed,
        returnableQuantity,
        effectiveLinePaidPaise: effectiveLinePaid,
        unitRefundPaise,
      };
    });

    const hasReturnableItems = returnableItems.some(item => item.returnableQuantity > 0);
    let eligible = true;
    let reasonIfIneligible: string | null = null;

    if (order.status !== 'DELIVERED') {
      eligible = false;
      reasonIfIneligible = `Returns open for ${windowDays} days after delivery.`;
    } else if (!withinWindow) {
      eligible = false;
      reasonIfIneligible = `Return window closed on ${deadline.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })}.`;
    } else if (!hasReturnableItems) {
      eligible = false;
      reasonIfIneligible = 'All items in this order have already been included in active or completed return requests.';
    }

    return {
      eligible,
      windowDays,
      deliveredAt: order.status === 'DELIVERED' ? deliveredAt : null,
      deadline: order.status === 'DELIVERED' ? deadline : null,
      reasonIfIneligible,
      uploadsEnabled: Boolean(categoryImageConfig()),
      returnableItems,
      returns: order.returnRequests.map(row => this.presentReturn(row)),
    };
  }

  async createReturn(userId: string, orderId: string, input: CreateReturnInput) {
    const customerId = await this.ownerCustomerId(userId);
    const seen = new Set<string>();
    for (const item of input.items) {
      if (seen.has(item.orderItemId)) {
        throw new BadRequestException('Duplicate order items are not allowed in a single return request.');
      }
      seen.add(item.orderItemId);
    }

    const windowDays = returnWindowDays();

    const created = await this.db.$transaction(async tx => {
      await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtext(${orderId}))`;
      const order = await tx.order.findFirst({
        where: { id: orderId, customerId },
        include: {
          lines: true,
          shipments: { select: { deliveredAt: true } },
          returnRequests: {
            where: { status: { notIn: ['REJECTED', 'CANCELLED'] } },
            include: { items: true },
          },
        },
      });
      if (!order) throw new NotFoundException('Order not found.');
      if (order.status !== 'DELIVERED') {
        throw new BadRequestException('Returns can only be requested for delivered orders.');
      }

      const deliveredAt = this.deliveredTimestamp(order);
      const deadline = new Date(deliveredAt.getTime() + windowDays * 86_400_000);
      if (Date.now() > deadline.getTime()) {
        throw new BadRequestException('The return window for this order has expired.');
      }

      const committedByLine = new Map<string, number>();
      let committedRefundPaise = 0;
      for (const req of order.returnRequests) {
        committedRefundPaise += req.refundAmountPaise;
        for (const item of req.items) {
          committedByLine.set(item.orderLineId, (committedByLine.get(item.orderLineId) ?? 0) + item.quantity);
        }
      }

      let rawRefundPaise = 0;
      for (const item of input.items) {
        const line = order.lines.find(l => l.id === item.orderItemId);
        if (!line) {
          throw new BadRequestException('One or more selected items do not belong to this order.');
        }
        const alreadyCommitted = committedByLine.get(line.id) ?? 0;
        const available = line.quantity - alreadyCommitted;
        if (item.quantity > available) {
          throw new BadRequestException(
            `Cannot return ${item.quantity} of ${line.productName}; only ${Math.max(0, available)} returnable.`,
          );
        }
        const effectiveLinePaid = this.effectiveLinePaidPaise(order, line.id);
        rawRefundPaise += Math.round((effectiveLinePaid * item.quantity) / line.quantity);
      }

      const maxRemainingRefund = Math.max(0, order.totalPaise - committedRefundPaise);
      const refundAmountPaise = Math.min(roundWholeInrPaise(rawRefundPaise), maxRemainingRefund);

      let returnNumber = generateReturnNumber();
      for (let attempt = 0; attempt < 4; attempt++) {
        const existing = await tx.returnRequest.findUnique({
          where: { returnNumber },
          select: { id: true },
        });
        if (!existing) break;
        returnNumber = generateReturnNumber();
      }

      return tx.returnRequest.create({
        data: {
          returnNumber,
          orderId: order.id,
          userId,
          status: 'REQUESTED',
          reason: input.reason,
          description: input.description?.trim() || null,
          preferredResolution: input.preferredResolution,
          refundAmountPaise,
          images: input.images ?? [],
          items: {
            create: input.items.map(item => ({
              orderLineId: item.orderItemId,
              quantity: item.quantity,
            })),
          },
        },
        include: {
          items: {
            include: {
              orderLine: {
                select: {
                  id: true,
                  productName: true,
                  variantName: true,
                  sku: true,
                  quantity: true,
                  unitPricePaise: true,
                  totalPaise: true,
                  optionsSnapshot: true,
                },
              },
            },
          },
        },
      });
    });

    void this.mail.sendReturnStatusEmail(created.id);
    return this.presentReturn(created);
  }

  async cancelReturn(userId: string, returnId: string) {
    const customerId = await this.ownerCustomerId(userId);
    const updated = await this.db.$transaction(async tx => {
      await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtext(${returnId}))`;
      const existing = await tx.returnRequest.findFirst({
        where: { id: returnId, order: { customerId } },
      });
      if (!existing) throw new NotFoundException('Return request not found.');
      if (existing.status !== 'REQUESTED') {
        throw new ConflictException('Only return requests with Requested status can be cancelled.');
      }
      return tx.returnRequest.update({
        where: { id: returnId },
        data: { status: 'CANCELLED', cancelledAt: new Date() },
        include: {
          items: {
            include: {
              orderLine: {
                select: {
                  id: true,
                  productName: true,
                  variantName: true,
                  sku: true,
                  quantity: true,
                  unitPricePaise: true,
                  totalPaise: true,
                  optionsSnapshot: true,
                },
              },
            },
          },
        },
      });
    });
    return this.presentReturn(updated);
  }

  async adminList(query: AdminReturnsQuery) {
    const baseWhere: Prisma.ReturnRequestWhereInput = query.search
      ? {
          OR: [
            { returnNumber: { contains: query.search, mode: 'insensitive' } },
            { order: { orderNumber: { contains: query.search, mode: 'insensitive' } } },
            { order: { email: { contains: query.search, mode: 'insensitive' } } },
            { user: { name: { contains: query.search, mode: 'insensitive' } } },
            { user: { email: { contains: query.search, mode: 'insensitive' } } },
          ],
        }
      : {};

    const where: Prisma.ReturnRequestWhereInput =
      query.status && query.status !== 'ALL'
        ? { ...baseWhere, status: query.status }
        : baseWhere;

    const [total, rows, grouped] = await this.db.$transaction([
      this.db.returnRequest.count({ where }),
      this.db.returnRequest.findMany({
        where,
        include: {
          order: { select: { id: true, orderNumber: true, email: true, customer: { select: { name: true } } } },
          user: { select: { id: true, name: true, email: true } },
          items: {
            include: {
              orderLine: { select: { productName: true, sku: true, variantName: true } },
            },
          },
        },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      this.db.returnRequest.groupBy({
        by: ['status'],
        where: baseWhere,
        orderBy: { status: 'asc' },
        _count: { id: true },
      }),
    ]);

    const counts: Record<string, number> = { ALL: 0 };
    for (const s of ALL_STATUSES) counts[s] = 0;
    for (const g of grouped) {
      const c = (g._count as { id: number }).id;
      counts[g.status] = c;
      counts.ALL += c;
    }

    return {
      items: rows.map(row => ({
        id: row.id,
        returnNumber: row.returnNumber,
        orderId: row.orderId,
        orderNumber: row.order.orderNumber,
        customerName: row.user.name || row.order.customer?.name || row.order.email,
        customerEmail: row.user.email || row.order.email,
        status: row.status,
        reason: row.reason,
        preferredResolution: row.preferredResolution,
        refundAmountPaise: row.refundAmountPaise,
        itemCount: row.items.reduce((sum, i) => sum + i.quantity, 0),
        itemSummary: row.items.map(i => `${i.orderLine.productName} × ${i.quantity}`).join(', '),
        createdAt: row.createdAt,
        pickupDate: row.pickupDate,
      })),
      page: query.page,
      pageSize: query.pageSize,
      total,
      counts,
    };
  }

  async adminDetail(id: string) {
    const row = await this.db.returnRequest.findUnique({
      where: { id },
      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            status: true,
            totalPaise: true,
            subtotalPaise: true,
            discountPaise: true,
            couponCodeSnapshot: true,
            deliveryAddress: true,
            email: true,
            phone: true,
            createdAt: true,
          },
        },
        user: { select: { id: true, name: true, email: true } },
        items: {
          include: {
            orderLine: {
              select: {
                id: true,
                variantId: true,
                productName: true,
                variantName: true,
                sku: true,
                quantity: true,
                unitPricePaise: true,
                totalPaise: true,
                optionsSnapshot: true,
              },
            },
          },
        },
      },
    });
    if (!row) throw new NotFoundException('Return request not found.');

    return {
      ...this.presentReturn(row),
      customer: {
        id: row.user.id,
        name: row.user.name,
        email: row.user.email || row.order.email,
        phone: row.order.phone,
      },
      order: {
        id: row.order.id,
        orderNumber: row.order.orderNumber,
        status: row.order.status,
        totalPaise: row.order.totalPaise,
        couponCode: row.order.couponCodeSnapshot,
        createdAt: row.order.createdAt,
        deliveryAddress: safeAddress(row.order.deliveryAddress),
      },
      allowedTransitions: ALLOWED_TRANSITIONS[row.status],
    };
  }

  async adminUpdateStatus(id: string, input: UpdateReturnStatusInput) {
    const updated = await this.db.$transaction(async tx => {
      await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtext(${id}))`;
      const current = await tx.returnRequest.findUnique({
        where: { id },
        include: {
          items: {
            include: {
              orderLine: { select: { id: true, variantId: true, productName: true, sku: true } },
            },
          },
        },
      });
      if (!current) throw new NotFoundException('Return request not found.');

      const allowed = ALLOWED_TRANSITIONS[current.status];
      if (!allowed.includes(input.status)) {
        throw new BadRequestException(
          `Invalid return status transition from ${current.status} to ${input.status}.`,
        );
      }

      if (input.status === 'REJECTED' && (!input.adminNote || input.adminNote.trim().length < 3)) {
        throw new BadRequestException('An admin note explaining the rejection is required.');
      }

      const now = new Date();
      const data: Prisma.ReturnRequestUpdateInput = {
        status: input.status,
        ...(input.adminNote !== undefined ? { adminNote: input.adminNote.trim() || null } : {}),
        ...(input.pickupDate !== undefined ? { pickupDate: input.pickupDate } : {}),
        ...(input.refundReference !== undefined
          ? { refundReference: input.refundReference.trim() || null }
          : {}),
      };

      if (input.status === 'APPROVED') data.approvedAt = now;
      if (input.status === 'PICKUP_SCHEDULED') data.pickupScheduledAt = now;
      if (input.status === 'ITEM_RECEIVED') {
        data.receivedAt = now;
        if (input.restockItems && !current.itemsRestocked) {
          for (const item of current.items) {
            if (item.orderLine.variantId) {
              await tx.productVariant.update({
                where: { id: item.orderLine.variantId },
                data: { stockQuantity: { increment: item.quantity } },
              });
            }
          }
          data.itemsRestocked = true;
        }
      }
      if (input.status === 'COMPLETED') data.completedAt = now;
      if (input.status === 'REJECTED') data.rejectedAt = now;

      return tx.returnRequest.update({
        where: { id },
        data,
        include: {
          items: {
            include: {
              orderLine: {
                select: {
                  id: true,
                  productName: true,
                  variantName: true,
                  sku: true,
                  quantity: true,
                  unitPricePaise: true,
                  totalPaise: true,
                  optionsSnapshot: true,
                },
              },
            },
          },
        },
      });
    });

    void this.mail.sendReturnStatusEmail(updated.id);
    return {
      ...this.presentReturn(updated),
      allowedTransitions: ALLOWED_TRANSITIONS[updated.status],
    };
  }
}
