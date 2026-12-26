import { apiClient } from './apiClient';
import type { CheckoutInput, Order, PaymentLaunch, PaymentResult } from '../types';

export const orderApi = {
  list: () => apiClient<Order[]>('orders'),
  detail: (id: string) => apiClient<Order>(`orders/${encodeURIComponent(id)}`),
  cancel: (id: string, body: { reason: string; note?: string }) => apiClient(`orders/${encodeURIComponent(id)}/cancel`, { method: 'POST', body }),
  checkout: (body: CheckoutInput) => apiClient<PaymentLaunch>('orders/checkout', { method: 'POST', body }),
  retry: (id: string) => apiClient<PaymentLaunch>(`orders/${encodeURIComponent(id)}/retry-payment`, { method: 'POST' }),
  verify: (body: { orderId: string; razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string }) => apiClient<PaymentResult>('payments/razorpay/verify', { method: 'POST', body }),
  fail: (body: { orderId: string; razorpayOrderId: string; code?: string; reason?: string }) => apiClient<PaymentResult>('payments/razorpay/fail', { method: 'POST', body }),
  getOrders: () => orderApi.list(),
  getOrderById: (id: string) => orderApi.detail(id),
  retryPayment: (id: string) => orderApi.retry(id),
  verifyRazorpayPayment: (body: { orderId: string; razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string }) => orderApi.verify(body),
  failRazorpayPayment: (body: { orderId: string; razorpayOrderId: string; code?: string; reason?: string }) => orderApi.fail(body),
};
