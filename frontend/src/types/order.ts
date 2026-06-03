import type { Address } from './user';

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUNDED';

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
export type PaymentProvider = 'RAZORPAY' | 'COD';

export interface OrderItem {
  id: number;
  orderId: number;
  productId: number;
  variantId: number;
  productName: string;
  variantSku: string;
  size: string;
  color: string;
  quantity: number;
  /** paise */
  unitPrice: number;
  /** percent stored as int (e.g. 12) */
  gstRate: number;
  /** paise */
  gstAmount: number;
  /** paise */
  total: number;
  /** Present on admin order lists — lets the row link to the product page. */
  product?: { slug: string };
}

export interface OrderStatusHistoryEntry {
  id: number;
  orderId: number;
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  notes: string | null;
  createdAt: string;
}

export interface Order {
  id: number;
  userId: number;
  addressId: number;
  status: OrderStatus;
  /** paise */
  subtotal: number;
  gstAmount: number;
  discountAmount: number;
  shippingAmount: number;
  total: number;
  paymentStatus: PaymentStatus;
  paymentRef: string | null;
  paymentProvider: PaymentProvider | null;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  razorpaySignature: string | null;

  couponCode: string | null;
  couponDiscount: number;

  trackingNumber: string | null;
  trackingUrl: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;
  cancellationReason: string | null;

  createdAt: string;
  updatedAt: string;

  items: OrderItem[];
  address?: Address;
  statusHistory?: OrderStatusHistoryEntry[];
}

export interface PlaceOrderInput {
  addressId: number;
  paymentProvider: PaymentProvider;
  couponCode?: string;
  notes?: string;
}

export interface VerifyPaymentInput {
  orderId: number;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface CreatePaymentOrderInput {
  orderId: number;
}

export interface CreatePaymentOrderResponse {
  /** Internal QuickXKart order id */
  orderId: number;
  /** Razorpay order id used by checkout.js */
  razorpayOrderId: string;
  /** Total in paise */
  amount: number;
  currency: 'INR';
  keyId: string;
}
