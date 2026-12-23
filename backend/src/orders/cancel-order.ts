import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { OrderMailService } from './order-mail.service';

const cancellable = new Set(['PENDING_PAYMENT', 'NEW', 'ACCEPTED', 'PROCESSING', 'READY_TO_SHIP', 'ON_HOLD']);

export function canCancelOrder(status: string, shipments: { dispatchedAt: Date | null; lines?: unknown[] }[]) {
  return cancellable.has(status) && !shipments.some(shipment => shipment.dispatchedAt || shipment.lines?.length);
}

export async function cancelOrder(
  db: PrismaService,
  mail: OrderMailService | undefined,
  orderId: string,
  actor: { type: 'CUSTOMER'; customerId: string } | { type: 'ADMIN'; adminId: string },
  input: { reason: string; note?: string; restockItems?: boolean },
) {
  const result = await db.$transaction(async tx => {
    // Payment capture and admin status transitions use this same order lock.
    await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtext(${orderId}))`;
    const order = await tx.order.findFirst({
      where: { id: orderId, ...(actor.type === 'CUSTOMER' ? { customerId: actor.customerId } : {}) },
      include: {
        lines: { select: { variantIdSnapshot: true, quantity: true } },
        shipments: { include: { lines: { select: { orderLineId: true } } } },
        payments: { include: { refunds: { select: { amountPaise: true, status: true } } } },
      },
    });
    if (!order) throw new NotFoundException('Order not found.');
    if (!canCancelOrder(order.status, order.shipments)) {
      throw new BadRequestException('This order has already shipped or can no longer be cancelled online.');
    }

    const paidPaise = Math.max(0, order.payments.reduce((sum, payment) =>
      sum + (['SUCCEEDED', 'PARTIALLY_REFUNDED', 'REFUNDED'].includes(payment.status)
        ? payment.amountPaise - payment.refunds.filter(refund => refund.status === 'SUCCEEDED').reduce((n, refund) => n + refund.amountPaise, 0)
        : 0), 0));
    const shouldRestock = paidPaise > 0 && order.status !== 'PENDING_PAYMENT' && input.restockItems !== false && !order.stockRestocked;
    if (shouldRestock) {
      const byVariant = new Map<string, number>();
      for (const line of order.lines) byVariant.set(line.variantIdSnapshot, (byVariant.get(line.variantIdSnapshot) ?? 0) + line.quantity);
      for (const [variantId, quantity] of byVariant) {
        const restored = await tx.productVariant.updateMany({ where: { id: variantId }, data: { stockQuantity: { increment: quantity } } });
        if (restored.count !== 1) throw new ConflictException('Stock could not be restored. Contact support before cancelling this order.');
      }
    }
    const now = new Date();
    const saved = await tx.order.update({ where: { id: orderId }, data: {
      status: 'CANCELLED', cancelledAt: now, cancelledBy: actor.type, cancelReason: input.reason,
      cancelNote: input.note?.trim() || null, stockRestocked: shouldRestock,
      refundStatus: paidPaise > 0 ? 'PENDING' : 'NONE', refundAmountPaise: paidPaise,
    } });
    const event = await tx.orderStatusHistory.create({ data: {
      orderId, adminId: actor.type === 'ADMIN' ? actor.adminId : null,
      previousStatus: order.status, status: 'CANCELLED', action: 'cancel',
      reason: input.reason, actorType: actor.type, note: 'Order cancelled.', internalNote: input.note?.trim() || null,
    } });
    return { saved, event };
  });
  if (mail) void mail.sendOrderStatusUpdate(orderId, { action: 'cancel', targetStatus: 'CANCELLED', eventId: result.event.id });
  return { id: result.saved.id, status: result.saved.status, cancelledAt: result.saved.cancelledAt,
    cancelledBy: result.saved.cancelledBy, cancelReason: result.saved.cancelReason,
    stockRestocked: result.saved.stockRestocked, refundStatus: result.saved.refundStatus,
    refundAmountPaise: result.saved.refundAmountPaise };
}
