import type { Product, Category } from '@/types/product';
import type { CartSummary } from '@/types/cart';
import type { User } from '@/types/user';
import type { Order } from '@/types/order';

// Catalog is intentionally empty — real products/categories load from backend
// once `VITE_ENABLE_MSW=false`. Will be repopulated via admin/seed after launch.
export const mockCategories: Category[] = [];

export const mockProducts: Product[] = [];

export const mockUser: User = {
  id: 1,
  email: 'demo@quickxkart.com',
  name: 'Demo Customer',
  phone: '+91 98765 43210',
  role: 'CUSTOMER',
  isVerified: true,
  createdAt: new Date('2026-01-15').toISOString(),
  updatedAt: new Date().toISOString(),
};

export const mockEmptyCart: CartSummary = {
  items: [],
  totalItems: 0,
  subtotal: 0,
  gstAmount: 0,
  shippingAmount: 0,
  discountAmount: 0,
  total: 0,
  appliedCouponCode: null,
};

export const mockOrders: Order[] = [];
