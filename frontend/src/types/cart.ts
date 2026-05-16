import type { Product, ProductVariant, ProductImage } from './product';

export interface CartItem {
  id: number;
  userId: number;
  productId: number;
  variantId: number;
  quantity: number;
  addedAt: string;

  product: Pick<Product, 'id' | 'slug' | 'name' | 'basePrice' | 'discountedPrice' | 'gstRate'> & {
    images?: ProductImage[];
  };
  variant: ProductVariant;
}

export interface CartSummary {
  items: CartItem[];
  totalItems: number;
  /** paise */
  subtotal: number;
  /** paise */
  gstAmount: number;
  /** paise */
  shippingAmount: number;
  /** paise */
  discountAmount: number;
  /** paise */
  total: number;
  appliedCouponCode?: string | null;
}

export interface AddToCartInput {
  variantId: number;
  quantity: number;
}

export interface UpdateCartItemInput {
  quantity: number;
}
