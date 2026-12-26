import { api } from '../../lib/api';

export type PaymentLaunch = { orderId: string; orderNumber: string; razorpayOrderId: string; amount: number; currency: 'INR'; keyId: string; prefill: { name: string; email: string; contact: string } };
export type CustomerOrder = { statusHistory: { id: string; toStatus: string; label: string; note: string | null; createdAt: string }[]; id: string; orderNumber: string; createdAt: string; status: string; paymentStatus: string; currency: string; sourceMode: string; subtotalPaise: number; discountPaise: number; automaticDiscountPaise: number; couponDiscountPaise: number; shippingPaise: number; giftFeePaise: number; totalPaise: number; couponCode: string | null; paidAmountPaise?: number; canCancel?: boolean; cancelledAt?: string | null; cancelledBy?: string | null; cancelReason?: string | null; cancelNote?: string | null; refundStatus?: 'NONE' | 'PENDING' | 'PROCESSED'; refundAmountPaise?: number; refundReference?: string | null; refundedAt?: string | null; shippingAddress: unknown; billingAddress: unknown; lines: { id: string; productName: string; sku: string; quantity: number; unitPricePaise: number; effectiveUnitPricePaise: number; discountPaise: number; totalPaise: number; attributes: { title: string; value: string }[]; image: { url: string; altText?: string | null } | null; giftWrapEnabled: boolean; giftWrapFeePaise: number; giftMessage: string | null }[]; payments: { id: string; status: string; providerPaymentId: string | null; failureCode: string | null; failureReason: string | null; paidAt: string | null }[] };
export type CancelReason = 'ORDERED_BY_MISTAKE' | 'CHANGED_MY_MIND' | 'FOUND_BETTER_PRICE' | 'DELIVERY_TAKING_TOO_LONG' | 'WRONG_ADDRESS_OR_ITEM' | 'OTHER';

export type ReturnStatus = 'REQUESTED' | 'APPROVED' | 'PICKUP_SCHEDULED' | 'ITEM_RECEIVED' | 'COMPLETED' | 'REJECTED' | 'CANCELLED';
export type ReturnReason = 'DAMAGED_IN_TRANSIT' | 'DEFECTIVE' | 'WRONG_ITEM' | 'SIZE_OR_COLOR_MISMATCH' | 'NOT_AS_EXPECTED' | 'OTHER';
export type ReturnResolution = 'REFUND' | 'REPLACEMENT';

export type ReturnRequestItemDto = {
  id: string;
  orderItemId: string;
  quantity: number;
  productName: string;
  variantName: string;
  sku: string;
  image: { url: string; altText: string | null } | null;
};

export type ReturnRequestDto = {
  id: string;
  returnNumber: string;
  orderId: string;
  status: ReturnStatus;
  reason: ReturnReason;
  description: string | null;
  preferredResolution: ReturnResolution;
  refundAmountPaise: number;
  images: string[];
  adminNote: string | null;
  pickupDate: string | null;
  refundReference: string | null;
  itemsRestocked: boolean;
  createdAt: string;
  updatedAt: string;
  approvedAt: string | null;
  pickupScheduledAt: string | null;
  receivedAt: string | null;
  completedAt: string | null;
  rejectedAt: string | null;
  cancelledAt: string | null;
  items: ReturnRequestItemDto[];
};

export type ReturnableItemDto = {
  orderItemId: string;
  productName: string;
  variantName: string;
  sku: string;
  image: { url: string; altText: string | null } | null;
  orderedQuantity: number;
  committedReturnQuantity: number;
  returnableQuantity: number;
  effectiveLinePaidPaise: number;
  unitRefundPaise: number;
};

export type OrderReturnsResponse = {
  eligible: boolean;
  windowDays: number;
  deliveredAt: string | null;
  deadline: string | null;
  reasonIfIneligible: string | null;
  uploadsEnabled: boolean;
  returnableItems: ReturnableItemDto[];
  returns: ReturnRequestDto[];
};

export const canStartReturn = (data: OrderReturnsResponse | null | undefined) =>
  Boolean(data?.eligible && data.returnableItems.some(item => item.returnableQuantity > 0));

export const ordersApi = {
  list: () => api<CustomerOrder[]>('orders'),
  detail: (id: string) => api<CustomerOrder>(`orders/${encodeURIComponent(id)}`),
  cancel: (id: string, body: { reason: CancelReason; note?: string }) => api(`orders/${encodeURIComponent(id)}/cancel`, { method: 'POST', body }),
  checkout: (body: { mode: 'CART' | 'DIRECT'; shippingAddressId: string; billingAddressId: string; couponCode?: string; variantId?: string; quantity?: number; giftOptions?: { variantId: string; giftWrapSelected: boolean; giftMessage: string | null }[]; giftWrapSelected?: boolean; giftMessage?: string | null }) => api<PaymentLaunch>('orders/checkout', { method: 'POST', body }),
  retry: (id: string) => api<PaymentLaunch>(`orders/${encodeURIComponent(id)}/retry-payment`, { method: 'POST' }),
  verify: (body: { orderId: string; razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string }) => api<{ orderId: string; status: string }>('payments/razorpay/verify', { method: 'POST', body }),
  fail: (body: { orderId: string; razorpayOrderId: string; code?: string; reason?: string }) => api<{ orderId: string; status: string }>('payments/razorpay/fail', { method: 'POST', body }),
  getReturns: (orderId: string) => api<OrderReturnsResponse>(`orders/${encodeURIComponent(orderId)}/returns`),
  createReturn: (orderId: string, body: { items: { orderItemId: string; quantity: number }[]; reason: ReturnReason; description?: string; preferredResolution: ReturnResolution; images?: string[] }) =>
    api<ReturnRequestDto>(`orders/${encodeURIComponent(orderId)}/returns`, { method: 'POST', body }),
  uploadReturnPhoto: (orderId: string, file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    return api<{ url: string; publicId: string }>(`orders/${encodeURIComponent(orderId)}/returns/upload`, { method: 'POST', body: formData });
  },
  cancelReturn: (returnId: string) => api<ReturnRequestDto>(`returns/${encodeURIComponent(returnId)}/cancel`, { method: 'POST' }),
};
