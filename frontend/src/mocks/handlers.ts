import { http, HttpResponse, delay } from 'msw';
import { env } from '@/env';
import type { ApiSuccess } from '@/types/api';
import type { CartSummary, CartItem } from '@/types/cart';
import type { Order } from '@/types/order';
import {
  mockProducts,
  mockCategories,
  mockUser,
  mockEmptyCart,
  mockOrders,
} from './fixtures';

/**
 * MSW handlers — emulate the backend response envelope for offline dev.
 * Activated only when VITE_ENABLE_MSW=true (see src/main.tsx).
 *
 * Handlers cover the routes the frontend reads during normal browsing:
 *   - products list, search, featured, by-slug
 *   - categories tree, by-slug
 *   - cart get/add/update/remove/clear
 *   - auth login/register/refresh/me/logout
 *   - orders list, get, place
 *   - users me, addresses
 *   - wishlist toggle
 *
 * Errors that fail validation are also emulated so error states render.
 */

const API = env.VITE_API_BASE_URL;

const ok = <T>(data: T, extra: Partial<ApiSuccess<T>> = {}): HttpResponse<ApiSuccess<T>> =>
  HttpResponse.json<ApiSuccess<T>>({ success: true, data, ...extra });

const fail = (code: string, message: string, status = 400) =>
  HttpResponse.json(
    { success: false, error: { code, message } },
    { status }
  );

// In-memory cart so add/remove actually mutates between requests.
let cart: CartSummary = structuredClone(mockEmptyCart);

function recalculateCart(items: CartItem[]): CartSummary {
  const subtotal = items.reduce((sum, item) => {
    const price = item.product.discountedPrice ?? item.product.basePrice;
    return sum + price * item.quantity;
  }, 0);
  const gstAmount = Math.round(subtotal * 0.12);
  const shippingAmount = subtotal >= 99900 ? 0 : 4900;
  const total = subtotal + gstAmount + shippingAmount;
  return {
    items,
    totalItems: items.reduce((s, i) => s + i.quantity, 0),
    subtotal,
    gstAmount,
    shippingAmount,
    discountAmount: 0,
    total,
    appliedCouponCode: null,
  };
}

export const handlers = [
  // ── Products ────────────────────────────────────────────────────────────
  http.get(`${API}/products`, async ({ request }) => {
    await delay(120);
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? 1);
    const limit = Number(url.searchParams.get('limit') ?? 20);
    const isFeatured = url.searchParams.get('isFeatured');
    const categorySlug = url.searchParams.get('categorySlug');
    const sort = url.searchParams.get('sort');

    let items = [...mockProducts];
    if (isFeatured === 'true') items = items.filter((p) => p.isFeatured);
    if (categorySlug) {
      const cat = mockCategories.find((c) => c.slug === categorySlug) ??
        mockCategories.flatMap((c) => c.children ?? []).find((c) => c.slug === categorySlug);
      if (cat) items = items.filter((p) => p.categoryId === cat.id);
    }
    if (sort === 'price_asc') items.sort((a, b) => a.basePrice - b.basePrice);
    if (sort === 'price_desc') items.sort((a, b) => b.basePrice - a.basePrice);
    if (sort === 'newest') items.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

    const total = items.length;
    const start = (page - 1) * limit;
    const slice = items.slice(start, start + limit);
    const totalPages = Math.max(1, Math.ceil(total / limit));

    return ok(slice, {
      pagination: {
        page, limit, total, totalPages,
        nextPage: page < totalPages ? page + 1 : null,
      },
    });
  }),

  http.get(`${API}/products/featured`, async () => {
    await delay(80);
    return ok(mockProducts.filter((p) => p.isFeatured));
  }),

  http.get(`${API}/products/search`, async ({ request }) => {
    await delay(150);
    const url = new URL(request.url);
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
    const items = q
      ? mockProducts.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.brand?.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q)
        )
      : [];
    return ok(items, {
      pagination: {
        page: 1, limit: items.length, total: items.length,
        totalPages: 1, nextPage: null,
      },
    });
  }),

  http.get(`${API}/products/:slug`, async ({ params }) => {
    await delay(120);
    const product = mockProducts.find((p) => p.slug === params.slug);
    if (!product) return fail('NOT_FOUND', 'Product not found', 404);
    return ok(product);
  }),

  // ── Categories ──────────────────────────────────────────────────────────
  http.get(`${API}/categories`, async () => {
    await delay(60);
    return ok(mockCategories);
  }),

  http.get(`${API}/categories/:slug`, async ({ params }) => {
    await delay(80);
    const all = [
      ...mockCategories,
      ...mockCategories.flatMap((c) => c.children ?? []),
    ];
    const cat = all.find((c) => c.slug === params.slug);
    if (!cat) return fail('NOT_FOUND', 'Category not found', 404);
    return ok(cat);
  }),

  // ── Cart ────────────────────────────────────────────────────────────────
  http.get(`${API}/cart`, async () => {
    await delay(80);
    return ok(cart);
  }),

  http.post(`${API}/cart`, async ({ request }) => {
    await delay(180);
    const body = (await request.json()) as { variantId: number; quantity: number };
    const product = mockProducts.find((p) =>
      p.variants?.some((v) => v.id === body.variantId)
    );
    if (!product) return fail('NOT_FOUND', 'Variant not found', 404);
    const variant = product.variants!.find((v) => v.id === body.variantId)!;

    const existing = cart.items.find((i) => i.variantId === body.variantId);
    if (existing) {
      existing.quantity += body.quantity;
    } else {
      const item: CartItem = {
        id: cart.items.length + 1,
        userId: 1,
        productId: product.id,
        variantId: variant.id,
        quantity: body.quantity,
        addedAt: new Date().toISOString(),
        product: {
          id: product.id, slug: product.slug, name: product.name,
          basePrice: product.basePrice, discountedPrice: product.discountedPrice,
          gstRate: product.gstRate, images: product.images,
        },
        variant,
      };
      cart.items.push(item);
    }
    cart = recalculateCart(cart.items);
    return ok(cart);
  }),

  http.patch(`${API}/cart/:id`, async ({ params, request }) => {
    await delay(120);
    const body = (await request.json()) as { quantity: number };
    const item = cart.items.find((i) => i.id === Number(params.id));
    if (!item) return fail('NOT_FOUND', 'Cart item not found', 404);
    item.quantity = body.quantity;
    if (item.quantity <= 0) {
      cart.items = cart.items.filter((i) => i.id !== item.id);
    }
    cart = recalculateCart(cart.items);
    return ok(cart);
  }),

  http.delete(`${API}/cart/:id`, async ({ params }) => {
    await delay(100);
    cart.items = cart.items.filter((i) => i.id !== Number(params.id));
    cart = recalculateCart(cart.items);
    return ok(cart);
  }),

  http.delete(`${API}/cart`, async () => {
    await delay(80);
    cart = structuredClone(mockEmptyCart);
    return ok(cart);
  }),

  http.post(`${API}/cart/coupon`, async ({ request }) => {
    await delay(200);
    const body = (await request.json()) as { code: string };
    if (body.code.toUpperCase() !== 'FESTIVE10') {
      return fail('INVALID_COUPON', 'Coupon code is invalid or expired', 400);
    }
    cart.discountAmount = Math.round(cart.subtotal * 0.1);
    cart.appliedCouponCode = 'FESTIVE10';
    cart.total = cart.subtotal + cart.gstAmount + cart.shippingAmount - cart.discountAmount;
    return ok(cart);
  }),

  // ── Auth ────────────────────────────────────────────────────────────────
  http.post(`${API}/auth/login`, async ({ request }) => {
    await delay(220);
    const body = (await request.json()) as { email: string; password: string };
    if (body.email === 'demo@quickxkart.com' && body.password === 'Demo@1234') {
      return ok({
        user: mockUser,
        accessToken: `mock-jwt-${Date.now()}`,
      });
    }
    return fail('INVALID_CREDENTIALS', 'Email or password is incorrect', 401);
  }),

  http.post(`${API}/auth/register`, async ({ request }) => {
    await delay(280);
    const body = (await request.json()) as {
      email: string; password: string; name: string;
    };
    return ok({
      user: { ...mockUser, email: body.email, name: body.name },
      accessToken: `mock-jwt-${Date.now()}`,
    });
  }),

  http.post(`${API}/auth/refresh`, async () => {
    await delay(60);
    return ok({ accessToken: `mock-jwt-refreshed-${Date.now()}` });
  }),

  http.post(`${API}/auth/logout`, async () => {
    await delay(60);
    return ok({ ok: true });
  }),

  // ── Users ───────────────────────────────────────────────────────────────
  http.get(`${API}/users/me`, async () => {
    await delay(80);
    return ok(mockUser);
  }),

  http.patch(`${API}/users/me`, async ({ request }) => {
    await delay(120);
    const body = (await request.json()) as Partial<typeof mockUser>;
    Object.assign(mockUser, body);
    return ok(mockUser);
  }),

  http.get(`${API}/users/me/addresses`, async () => {
    await delay(60);
    return ok([
      {
        id: 1, userId: 1, label: 'Home', type: 'HOME',
        fullName: 'Demo Customer', phone: '+91 98765 43210',
        line1: '123 Festival Road', line2: 'Apt 4B',
        city: 'Mumbai', state: 'Maharashtra', pincode: '400001',
        isDefault: true,
      },
    ]);
  }),

  // ── Orders ──────────────────────────────────────────────────────────────
  http.get(`${API}/orders`, async () => {
    await delay(120);
    return ok(mockOrders, {
      pagination: { page: 1, limit: 10, total: mockOrders.length, totalPages: 1, nextPage: null },
    });
  }),

  http.get(`${API}/orders/:id`, async ({ params }) => {
    await delay(100);
    const order = mockOrders.find((o) => o.id === Number(params.id));
    if (!order) return fail('NOT_FOUND', 'Order not found', 404);
    return ok(order);
  }),

  http.post(`${API}/orders`, async ({ request }) => {
    await delay(300);
    const body = (await request.json()) as { addressId: number; paymentProvider: string };
    const newOrder: Order = {
      id: 1000 + mockOrders.length + 1,
      userId: 1,
      addressId: body.addressId,
      status: 'PENDING',
      subtotal: cart.subtotal,
      gstAmount: cart.gstAmount,
      discountAmount: cart.discountAmount,
      shippingAmount: cart.shippingAmount,
      total: cart.total,
      paymentStatus: 'PENDING',
      paymentRef: null,
      paymentProvider: body.paymentProvider as 'RAZORPAY' | 'COD',
      razorpayOrderId: `order_mock_${Date.now()}`,
      razorpayPaymentId: null,
      razorpaySignature: null,
      couponCode: cart.appliedCouponCode ?? null,
      couponDiscount: cart.discountAmount,
      trackingNumber: null, trackingUrl: null,
      shippedAt: null, deliveredAt: null, cancelledAt: null,
      cancellationReason: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      items: cart.items.map((ci, idx) => ({
        id: idx + 1, orderId: 1001, productId: ci.productId, variantId: ci.variantId,
        productName: ci.product.name, variantSku: ci.variant.sku,
        size: ci.variant.size, color: ci.variant.color, quantity: ci.quantity,
        unitPrice: ci.product.discountedPrice ?? ci.product.basePrice,
        gstRate: 12,
        gstAmount: Math.round((ci.product.discountedPrice ?? ci.product.basePrice) * 0.12) * ci.quantity,
        total: (ci.product.discountedPrice ?? ci.product.basePrice) * ci.quantity,
      })),
    };
    mockOrders.unshift(newOrder);
    return ok(newOrder);
  }),

  // ── Payments ────────────────────────────────────────────────────────────
  http.post(`${API}/payments/create-order`, async ({ request }) => {
    await delay(180);
    const body = (await request.json()) as { orderId: number };
    const order = mockOrders.find((o) => o.id === body.orderId);
    if (!order) return fail('NOT_FOUND', 'Order not found', 404);
    return ok({
      orderId: order.id,
      razorpayOrderId: order.razorpayOrderId ?? `order_mock_${Date.now()}`,
      amount: order.total,
      currency: 'INR' as const,
      keyId: env.VITE_RAZORPAY_KEY_ID,
    });
  }),

  http.post(`${API}/payments/verify`, async ({ request }) => {
    await delay(220);
    const body = (await request.json()) as { orderId: number };
    const order = mockOrders.find((o) => o.id === body.orderId);
    if (!order) return fail('NOT_FOUND', 'Order not found', 404);
    order.paymentStatus = 'PAID';
    order.status = 'CONFIRMED';
    order.paymentRef = `pay_mock_${Date.now()}`;
    return ok(order);
  }),

  // ── Wishlist ────────────────────────────────────────────────────────────
  http.get(`${API}/wishlist`, async () => {
    await delay(80);
    return ok([]);
  }),

  http.post(`${API}/wishlist`, async () => {
    await delay(120);
    return ok({ added: true });
  }),

  http.delete(`${API}/wishlist/:productId`, async () => {
    await delay(80);
    return ok({ ok: true });
  }),

  // ── Reviews ─────────────────────────────────────────────────────────────
  http.get(`${API}/products/:productId/reviews`, async () => {
    await delay(120);
    return ok(
      [
        { id: 1, productId: 1, userId: 2, rating: 5, title: 'Stunning piece', comment: 'Beautiful weave, exactly as pictured. The gold zari work is exquisite.', status: 'APPROVED' as const, createdAt: new Date(Date.now() - 5 * 86400_000).toISOString(), updatedAt: new Date().toISOString(), user: { id: 2, name: 'Priya S.' } },
        { id: 2, productId: 1, userId: 3, rating: 4, title: 'Worth the price', comment: 'Quality is great. Delivery was prompt. Slight crease on arrival but ironing fixed it.', status: 'APPROVED' as const, createdAt: new Date(Date.now() - 10 * 86400_000).toISOString(), updatedAt: new Date().toISOString(), user: { id: 3, name: 'Anjali R.' } },
      ],
      {
        pagination: { page: 1, limit: 10, total: 2, totalPages: 1, nextPage: null },
      }
    );
  }),
];
