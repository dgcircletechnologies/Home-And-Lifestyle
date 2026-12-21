import { api } from '../../lib/api';
import type { ReturnReason, ReturnResolution, ReturnStatus } from '../orders/orders-api';

export type AdminReturnListItem = {
  id: string;
  returnNumber: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  status: ReturnStatus;
  reason: ReturnReason;
  preferredResolution: ReturnResolution;
  refundAmountPaise: number;
  itemCount: number;
  itemSummary: string;
  createdAt: string;
  pickupDate: string | null;
};

export type AdminReturnList = {
  items: AdminReturnListItem[];
  page: number;
  pageSize: number;
  total: number;
  counts: Record<string, number>;
};

export type AdminReturnDetail = {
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
  items: {
    id: string;
    orderItemId: string;
    quantity: number;
    productName: string;
    variantName: string;
    sku: string;
    image: { url: string; altText: string | null } | null;
  }[];
  customer: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
  };
  order: {
    id: string;
    orderNumber: string;
    status: string;
    totalPaise: number;
    couponCode: string | null;
    createdAt: string;
    deliveryAddress: Record<string, unknown> | null;
  };
  allowedTransitions: ('APPROVED' | 'PICKUP_SCHEDULED' | 'ITEM_RECEIVED' | 'COMPLETED' | 'REJECTED')[];
};

export const REASON_LABELS: Record<ReturnReason, string> = {
  DAMAGED_IN_TRANSIT: 'Damaged in transit',
  DEFECTIVE: 'Defective',
  WRONG_ITEM: 'Wrong item received',
  SIZE_OR_COLOR_MISMATCH: 'Size / color mismatch',
  NOT_AS_EXPECTED: 'Not as expected',
  OTHER: 'Other',
};

export const adminReturnsService = {
  list: (query: URLSearchParams) => api<AdminReturnList>(`admin/returns?${query.toString()}`),
  detail: (id: string) => api<AdminReturnDetail>(`admin/returns/${encodeURIComponent(id)}`),
  updateStatus: (
    id: string,
    body: {
      status: 'APPROVED' | 'PICKUP_SCHEDULED' | 'ITEM_RECEIVED' | 'COMPLETED' | 'REJECTED';
      adminNote?: string;
      pickupDate?: string;
      restockItems?: boolean;
      refundReference?: string;
    },
  ) => api<AdminReturnDetail>(`admin/returns/${encodeURIComponent(id)}/status`, { method: 'PATCH', body }),
};
