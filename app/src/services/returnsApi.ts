import { apiClient } from './apiClient';
import type { StoreImage } from '../types';
export type ReturnableItem = { orderItemId: string; productName: string; variantName: string | null; sku: string; image: StoreImage | null; orderedQuantity: number; committedReturnQuantity: number; returnableQuantity: number; effectiveLinePaidPaise: number; unitRefundPaise: number };
export type ReturnRequest = { id: string; returnNumber: string; status: string; reason: string; description: string | null; preferredResolution: 'REFUND' | 'REPLACEMENT'; refundAmountPaise: number; adminNote: string | null; pickupDate: string | null; refundReference: string | null; createdAt: string; items: { id: string; orderItemId: string; quantity: number; productName: string }[] };
export type OrderReturns = { eligible: boolean; windowDays: number; deadline: string | null; reasonIfIneligible: string | null; uploadsEnabled: boolean; returnableItems: ReturnableItem[]; returns: ReturnRequest[] };
export const canStartReturn = (data: OrderReturns | null | undefined) =>
  Boolean(data?.eligible && data.returnableItems.some(item => item.returnableQuantity > 0));
export type CreateReturn = { items: { orderItemId: string; quantity: number }[]; reason: string; description?: string; preferredResolution: 'REFUND' | 'REPLACEMENT'; images?: string[] };
export const returnsApi = {
  list: (orderId: string) => apiClient<OrderReturns>(`orders/${encodeURIComponent(orderId)}/returns`),
  create: (orderId: string, body: CreateReturn) => apiClient<ReturnRequest>(`orders/${encodeURIComponent(orderId)}/returns`, { method: 'POST', body }),
  cancel: (id: string) => apiClient<ReturnRequest>(`returns/${encodeURIComponent(id)}/cancel`, { method: 'POST' }),
  upload: (orderId: string, asset: { uri: string; fileName?: string | null; mimeType?: string | null }) => {
    const body = new FormData();
    body.append('image', { uri: asset.uri, name: asset.fileName ?? 'return-proof.jpg', type: asset.mimeType ?? 'image/jpeg' } as unknown as Blob);
    return apiClient<{ url: string }>(`orders/${encodeURIComponent(orderId)}/returns/upload`, { method: 'POST', body, timeoutMs: 30000 });
  },
};
