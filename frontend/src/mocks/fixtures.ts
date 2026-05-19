import type { Product, Category, ProductImage, ProductVariant } from '@/types/product';
import type { CartSummary } from '@/types/cart';
import type { User } from '@/types/user';
import type { Order } from '@/types/order';

/* ──────────────────────────────────────────────────────────────────────────
 * Mock fixtures — Indian fashion brand catalogue
 * Cloudinary URLs use the public demo cloud (`demo`) so images actually load.
 * ────────────────────────────────────────────────────────────────────────── */

const cld = (publicId: string, w = 800) =>
  `https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_${w}/v1/${publicId}.jpg`;

export const mockCategories: Category[] = [
  {
    id: 1, name: 'Women', slug: 'women', parentId: null,
    description: 'Curated picks for women — ethnic to western fusion.',
    imageUrl: cld('samples/people/smiling-man'), isActive: true, sortOrder: 1,
    children: [
      { id: 11, name: 'Sarees', slug: 'sarees', parentId: 1, description: null, imageUrl: null, isActive: true, sortOrder: 1 },
      { id: 12, name: 'Kurtis', slug: 'kurtis', parentId: 1, description: null, imageUrl: null, isActive: true, sortOrder: 2 },
      { id: 13, name: 'Lehengas', slug: 'lehengas', parentId: 1, description: null, imageUrl: null, isActive: true, sortOrder: 3 },
    ],
  },
  {
    id: 2, name: 'Men', slug: 'men', parentId: null,
    description: 'Sherwanis, kurtas, and modern western edits.',
    imageUrl: cld('samples/people/jazz'), isActive: true, sortOrder: 2,
    children: [
      { id: 21, name: 'Sherwanis', slug: 'sherwanis', parentId: 2, description: null, imageUrl: null, isActive: true, sortOrder: 1 },
      { id: 22, name: 'Kurta Sets', slug: 'kurta-sets', parentId: 2, description: null, imageUrl: null, isActive: true, sortOrder: 2 },
      { id: 23, name: 'Shirts', slug: 'shirts', parentId: 2, description: null, imageUrl: null, isActive: true, sortOrder: 3 },
    ],
  },
  {
    id: 3, name: 'Kids', slug: 'kids', parentId: null,
    description: 'Festive and casual wear for kids.',
    imageUrl: cld('samples/animals/kitten-playing'), isActive: true, sortOrder: 3,
  },
  {
    id: 4, name: 'Ethnic', slug: 'ethnic', parentId: null,
    description: 'Heritage weaves and festive silhouettes.',
    imageUrl: cld('samples/landscapes/architecture-signs'), isActive: true, sortOrder: 4,
  },
  {
    id: 5, name: 'Western', slug: 'western', parentId: null,
    description: 'Modern western edits.',
    imageUrl: cld('samples/people/bicycle'), isActive: true, sortOrder: 5,
  },
  {
    id: 6, name: 'Sale', slug: 'sale', parentId: null,
    description: 'Up to 60% off across categories.',
    imageUrl: cld('samples/landscapes/beach-boat'), isActive: true, sortOrder: 6,
  },
];

function makeImages(productId: number, baseId: string): ProductImage[] {
  return [
    { id: productId * 10 + 1, productId, cloudinaryId: baseId, url: cld(baseId, 800), altText: null, sortOrder: 0, isPrimary: true },
    { id: productId * 10 + 2, productId, cloudinaryId: `${baseId}-2`, url: cld(baseId, 1200), altText: null, sortOrder: 1, isPrimary: false },
    { id: productId * 10 + 3, productId, cloudinaryId: `${baseId}-3`, url: cld(baseId, 600), altText: null, sortOrder: 2, isPrimary: false },
  ];
}

function makeVariants(productId: number, _basePrice: number): ProductVariant[] {
  const sizes: Array<ProductVariant['size']> = ['S', 'M', 'L', 'XL'];
  const colors = [
    { name: 'Magenta', hex: '#D4006A' },
    { name: 'Navy', hex: '#0B1D6E' },
    { name: 'Gold', hex: '#C8963E' },
  ];
  const out: ProductVariant[] = [];
  let id = productId * 100;
  for (const c of colors) {
    for (const s of sizes) {
      out.push({
        id: ++id,
        productId,
        sku: `QXK-${productId}-${c.name.slice(0, 2).toUpperCase()}-${s}`,
        size: s,
        color: c.name,
        colorHex: c.hex,
        stock: Math.floor(Math.random() * 30) + 1,
        status: 'ACTIVE',
        weight: 0.4,
        additionalPrice: s === 'XL' ? 20000 : 0,
      });
    }
  }
  return out;
}

const productSeeds: Array<{
  slug: string; name: string; brand: string; category: number;
  base: number; discount: number | null; image: string;
  description: string; featured: boolean; rating: number; reviews: number;
}> = [
  { slug: 'royal-banarasi-saree-magenta', name: 'Royal Banarasi Saree — Magenta', brand: 'Quickxkart Heritage', category: 11, base: 1299900, discount: 899900, image: 'samples/ecommerce/leather-bag-gray', description: 'Hand-woven Banarasi silk saree with gold zari work. A statement piece for festivities.', featured: true, rating: 4.8, reviews: 412 },
  { slug: 'midnight-navy-sherwani', name: 'Midnight Navy Sherwani', brand: 'Quickxkart Atelier', category: 21, base: 2499900, discount: 1899900, image: 'samples/ecommerce/leather-bag-gray', description: 'Embroidered velvet sherwani with mandarin collar. Tailored for the modern Indian groom.', featured: true, rating: 4.9, reviews: 218 },
  { slug: 'festive-gold-lehenga', name: 'Festive Gold Lehenga', brand: 'Quickxkart Heritage', category: 13, base: 1899900, discount: null, image: 'samples/ecommerce/accessories-bag', description: 'Three-piece lehenga with intricate gold thread embroidery and mirror work.', featured: true, rating: 4.7, reviews: 156 },
  { slug: 'modern-fusion-kurti', name: 'Modern Fusion Kurti', brand: 'Quickxkart Edit', category: 12, base: 199900, discount: 149900, image: 'samples/ecommerce/leather-bag-gray', description: 'Cotton kurti with contemporary block prints. Pairs with denim or palazzos.', featured: false, rating: 4.4, reviews: 89 },
  { slug: 'silk-kurta-pajama-set', name: 'Silk Kurta Pajama Set', brand: 'Quickxkart Atelier', category: 22, base: 549900, discount: 399900, image: 'samples/ecommerce/accessories-bag', description: 'Mulberry silk kurta with matching pajama. Festive and breathable.', featured: true, rating: 4.6, reviews: 142 },
  { slug: 'urban-linen-shirt', name: 'Urban Linen Shirt', brand: 'Quickxkart Edit', category: 23, base: 149900, discount: 119900, image: 'samples/ecommerce/leather-bag-gray', description: 'Pure linen shirt with contemporary fit. Effortless from desk to dinner.', featured: false, rating: 4.3, reviews: 67 },
  { slug: 'embroidered-anarkali', name: 'Embroidered Anarkali', brand: 'Quickxkart Heritage', category: 12, base: 799900, discount: 599900, image: 'samples/ecommerce/accessories-bag', description: 'Floor-length anarkali with thread embroidery and dupatta.', featured: true, rating: 4.7, reviews: 203 },
  { slug: 'royal-magenta-saree', name: 'Royal Magenta Saree', brand: 'Quickxkart Heritage', category: 11, base: 1599900, discount: 1199900, image: 'samples/ecommerce/leather-bag-gray', description: 'Pure silk saree with magenta-gold zari border.', featured: false, rating: 4.5, reviews: 98 },
  { slug: 'designer-blazer', name: 'Designer Blazer', brand: 'Quickxkart Atelier', category: 23, base: 459900, discount: null, image: 'samples/ecommerce/accessories-bag', description: 'Tailored blazer with subtle gold pinstripe.', featured: false, rating: 4.4, reviews: 54 },
  { slug: 'kids-festive-set', name: 'Kids Festive Set', brand: 'Quickxkart Junior', category: 3, base: 159900, discount: 119900, image: 'samples/ecommerce/leather-bag-gray', description: 'Cotton kurta-pyjama set for kids 4-12 years.', featured: false, rating: 4.6, reviews: 76 },
  { slug: 'velvet-sherwani-burgundy', name: 'Velvet Sherwani Burgundy', brand: 'Quickxkart Atelier', category: 21, base: 2899900, discount: 2299900, image: 'samples/ecommerce/accessories-bag', description: 'Burgundy velvet sherwani with hand embroidery.', featured: true, rating: 4.9, reviews: 187 },
  { slug: 'pastel-georgette-saree', name: 'Pastel Georgette Saree', brand: 'Quickxkart Heritage', category: 11, base: 449900, discount: 349900, image: 'samples/ecommerce/leather-bag-gray', description: 'Lightweight georgette saree in soft pastels.', featured: false, rating: 4.3, reviews: 112 },
  { slug: 'kids-casual-denim-set', name: 'Kids Casual Denim Set', brand: 'Quickxkart Junior', category: 3, base: 189900, discount: 149900, image: 'samples/ecommerce/shoes', description: 'Comfortable denim dungarees and t-shirt for kids.', featured: true, rating: 4.5, reviews: 65 },
  { slug: 'ethnic-handloom-kurta', name: 'Ethnic Handloom Kurta', brand: 'Quickxkart Heritage', category: 4, base: 229900, discount: null, image: 'samples/ecommerce/analog-classic', description: 'Authentic handloom woven kurta perfect for festive occasions.', featured: true, rating: 4.7, reviews: 124 },
  { slug: 'western-maxi-dress', name: 'Western Floral Maxi Dress', brand: 'Quickxkart Edit', category: 5, base: 299900, discount: 199900, image: 'samples/people/smiling-man', description: 'Breezy floral maxi dress for summer evenings.', featured: true, rating: 4.8, reviews: 342 },
  { slug: 'sale-end-of-season-jacket', name: 'End of Season Jacket', brand: 'Quickxkart Atelier', category: 6, base: 599900, discount: 299900, image: 'samples/people/jazz', description: 'Premium winter jacket on heavy clearance discount.', featured: false, rating: 4.1, reviews: 88 },
  { slug: 'kids-party-dress-pink', name: 'Kids Party Dress Pink', brand: 'Quickxkart Junior', category: 3, base: 249900, discount: 199900, image: 'samples/animals/kitten-playing', description: 'Frilly pink party dress with sequin details.', featured: false, rating: 4.6, reviews: 92 },
  { slug: 'western-denim-jacket', name: 'Western Classic Denim Jacket', brand: 'Quickxkart Edit', category: 5, base: 349900, discount: null, image: 'samples/ecommerce/leather-bag-gray', description: 'A timeless denim jacket that goes with everything.', featured: true, rating: 4.9, reviews: 450 },
  { slug: 'ethnic-block-print-skirt', name: 'Ethnic Block Print Skirt', brand: 'Quickxkart Heritage', category: 4, base: 159900, discount: 129900, image: 'samples/ecommerce/accessories-bag', description: 'Hand-block printed cotton skirt with a flared hem.', featured: false, rating: 4.4, reviews: 67 },
  { slug: 'western-crop-top', name: 'Western Chic Crop Top', brand: 'Quickxkart Edit', category: 5, base: 99900, discount: 79900, image: 'samples/landscapes/beach-boat', description: 'Ribbed knit crop top in solid colors.', featured: false, rating: 4.2, reviews: 115 },
  { slug: 'sale-designer-handbag', name: 'Designer Handbag Clearance', brand: 'Quickxkart Accessories', category: 6, base: 899900, discount: 399900, image: 'samples/ecommerce/leather-bag-gray', description: 'Genuine leather handbag at an unbeatable price.', featured: true, rating: 4.8, reviews: 231 },
  { slug: 'ethnic-silk-dupatta', name: 'Ethnic Silk Dupatta', brand: 'Quickxkart Heritage', category: 4, base: 199900, discount: null, image: 'samples/ecommerce/analog-classic', description: 'Pure silk dupatta with heavy zari border.', featured: true, rating: 4.7, reviews: 104 }
];

export const mockProducts: Product[] = productSeeds.map((seed, i) => {
  const id = i + 1;
  const cat = mockCategories.find((c) => c.id === seed.category) ??
    mockCategories.flatMap((c) => c.children ?? []).find((c) => c.id === seed.category)!;
  return {
    id,
    slug: seed.slug,
    name: seed.name,
    description: seed.description,
    brand: seed.brand,
    categoryId: seed.category,
    basePrice: seed.base,
    discountedPrice: seed.discount,
    gstRate: seed.base > 1000_00 ? 'RATE_12' : 'RATE_5',
    gender: seed.category === 3 ? 'KIDS' : seed.category < 20 ? 'FEMALE' : 'MALE',
    material: 'Cotton-Silk Blend',
    fabric: 'Premium',
    careInstructions: 'Dry clean only.',
    tags: 'festive,premium,handcrafted',
    isActive: true,
    isFeatured: seed.featured,
    averageRating: seed.rating,
    reviewCount: seed.reviews,
    createdAt: new Date(Date.now() - i * 86400_000).toISOString(),
    updatedAt: new Date(Date.now() - i * 86400_000).toISOString(),
    category: cat,
    variants: makeVariants(id, seed.discount ?? seed.base),
    images: makeImages(id, seed.image),
  };
});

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

export const mockOrders: Order[] = [
  {
    id: 1001,
    userId: 1,
    addressId: 1,
    status: 'DELIVERED',
    subtotal: 899900,
    gstAmount: 107988,
    discountAmount: 0,
    shippingAmount: 0,
    total: 1007888,
    paymentStatus: 'PAID',
    paymentRef: 'pay_demo_001',
    paymentProvider: 'RAZORPAY',
    razorpayOrderId: 'order_demo_001',
    razorpayPaymentId: 'pay_demo_001',
    razorpaySignature: null,
    couponCode: null,
    couponDiscount: 0,
    trackingNumber: 'QXK-2026-001',
    trackingUrl: null,
    shippedAt: new Date(Date.now() - 7 * 86400_000).toISOString(),
    deliveredAt: new Date(Date.now() - 2 * 86400_000).toISOString(),
    cancelledAt: null,
    cancellationReason: null,
    createdAt: new Date(Date.now() - 14 * 86400_000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 86400_000).toISOString(),
    items: [
      {
        id: 1, orderId: 1001, productId: 1, variantId: 101,
        productName: 'Royal Banarasi Saree — Magenta',
        variantSku: 'QXK-1-MA-M', size: 'M', color: 'Magenta',
        quantity: 1, unitPrice: 899900, gstRate: 12, gstAmount: 107988,
        total: 1007888,
      },
    ],
  },
];
