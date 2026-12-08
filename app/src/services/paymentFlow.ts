import type { RazorpayEvent } from '../components/RazorpayCheckoutModal';
import type { PaymentLaunch } from '../types';
import { orderApi } from './orderApi';

export type PaymentOutcome = { status: 'success' | 'failure' | 'pending' | 'exception';
  orderId: string; orderNumber: string; amount: number; paymentId?: string; reason?: string };

export async function settleRazorpayEvent(launch: PaymentLaunch, event: RazorpayEvent): Promise<PaymentOutcome> {
  const base = { orderId: launch.orderId, orderNumber: launch.orderNumber, amount: launch.amount };
  const reason = event.type === 'DISMISSED' ? 'Payment window was closed before completion.'
    : event.type === 'FAILED' ? event.description : undefined;
  try {
    const result = event.type === 'SUCCESS'
      ? await orderApi.verifyRazorpayPayment({ orderId: launch.orderId,
        razorpayOrderId: event.razorpay_order_id, razorpayPaymentId: event.razorpay_payment_id,
        razorpaySignature: event.razorpay_signature })
      : await orderApi.failRazorpayPayment({ orderId: launch.orderId,
        razorpayOrderId: launch.razorpayOrderId,
        code: event.type === 'DISMISSED' ? 'CHECKOUT_DISMISSED' : event.code,
        reason });
    return { ...base, status: result.status === 'PAID' ? 'success'
      : result.status === 'EXCEPTION' ? 'exception' : 'failure',
      ...(result.status === 'PAID' && event.type === 'SUCCESS' ? { paymentId: event.razorpay_payment_id } : {}),
      ...(result.status === 'FAILED' ? { reason } : {}),
      ...(result.status === 'EXCEPTION' ? { reason: 'Payment needs review. Please do not pay again.' } : {}) };
  } catch {
    // A timeout can race a provider callback. Read the durable order before displaying an outcome.
    try {
      const order = await orderApi.getOrderById(launch.orderId);
      if (order.paymentStatus === 'PAID') return { ...base, status: 'success',
        paymentId: order.payments.find(payment => payment.providerPaymentId)?.providerPaymentId ?? undefined };
      if (order.paymentStatus === 'EXCEPTION' || order.status === 'PAYMENT_EXCEPTION')
        return { ...base, status: 'exception', reason: 'Payment needs review. Please do not pay again.' };
      if (order.paymentStatus === 'FAILED') return { ...base, status: 'failure', reason };
    } catch { /* Status will be checked again on the result screen. */ }
    return { ...base, status: 'pending', reason: 'Payment status could not be confirmed. Check this order before trying again.' };
  }
}
