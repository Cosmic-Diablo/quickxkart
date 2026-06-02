import 'dotenv/config';
import { prisma } from '../src/config/db.js';
import bcrypt from 'bcryptjs';

interface SampleProduct {
  slug: string;
  name: string;
  description: string;
  brand: string;
  categorySlug: string;
  basePrice: number; // paise
  discountedPrice?: number; // paise
  gstRate: 'RATE_5' | 'RATE_12';
  gender: 'MALE' | 'FEMALE' | 'UNISEX' | 'KIDS';
  material: string;
  fabric?: string;
  tags: string;
  isFeatured: boolean;
  variants: Array<{
    sku: string;
    size: 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL' | 'XXXL' | 'FREE_SIZE';
    color: string;
    colorHex?: string;
    stock: number;
    additionalPrice?: number;
  }>;
  images: Array<{ url: string; cloudinaryId: string; isPrimary: boolean }>;
}

// picsum.photos/seed/<string>/400/500 returns a consistent real photo for each slug
const img = (slug: string) =>
  `https://picsum.photos/seed/${slug}/400/500`;

const SAMPLE_PRODUCTS: SampleProduct[] = [
  // ── ETHNIC — SAREES ──────────────────────────────────────────────
  {
    slug: 'banarasi-silk-saree-royal-blue',
    name: 'Banarasi Silk Saree',
    description:
      'Exquisite handwoven Banarasi silk saree with intricate zari work and traditional motifs. Perfect for weddings and festive occasions. Comes with an unstitched blouse piece.',
    brand: 'Varanasi Weavers',
    categorySlug: 'ethnic-sarees',
    basePrice: 349900,
    discountedPrice: 279900,
    gstRate: 'RATE_5',
    gender: 'FEMALE',
    material: 'Silk',
    fabric: '100% Pure Banarasi Silk',
    tags: 'saree,silk,banarasi,wedding,ethnic,festive',
    isFeatured: true,
    variants: [
      { sku: 'QXK-BSS-RBL-FREE', size: 'FREE_SIZE', color: 'Royal Blue', colorHex: '#4169E1', stock: 15 },
      { sku: 'QXK-BSS-RED-FREE', size: 'FREE_SIZE', color: 'Crimson Red', colorHex: '#DC143C', stock: 12 },
    ],
    images: [{ url: img('banarasi-silk-saree'), cloudinaryId: 'seed/banarasi-silk-saree', isPrimary: true }],
  },
  {
    slug: 'handblock-print-cotton-saree',
    name: 'Handblock Print Cotton Saree',
    description:
      'Beautiful block-printed cotton saree in Rajasthani style with floral motifs. Breathable, lightweight, and perfect for daily wear or casual outings.',
    brand: 'Jaipur Crafts',
    categorySlug: 'ethnic-sarees',
    basePrice: 149900,
    discountedPrice: 119900,
    gstRate: 'RATE_5',
    gender: 'FEMALE',
    material: 'Cotton',
    fabric: '100% Pure Cotton',
    tags: 'saree,cotton,handblock,rajasthani,casual',
    isFeatured: false,
    variants: [
      { sku: 'QXK-HBS-IND-FREE', size: 'FREE_SIZE', color: 'Indigo', colorHex: '#4B0082', stock: 20 },
      { sku: 'QXK-HBS-TER-FREE', size: 'FREE_SIZE', color: 'Terracotta', colorHex: '#C17B50', stock: 18 },
    ],
    images: [{ url: img('handblock-cotton-saree'), cloudinaryId: 'seed/handblock-cotton-saree', isPrimary: true }],
  },
  // ── ETHNIC — ANARKALIS ───────────────────────────────────────────
  {
    slug: 'embroidered-anarkali-suit',
    name: 'Embroidered Anarkali Suit',
    description:
      'Stunning floor-length Anarkali suit with heavy thread embroidery on the yoke. Includes churidar and embroidered dupatta. Ideal for weddings and festive gatherings.',
    brand: 'Lucknow Chikan House',
    categorySlug: 'ethnic-anarkalis',
    basePrice: 199900,
    discountedPrice: 149900,
    gstRate: 'RATE_12',
    gender: 'FEMALE',
    material: 'Georgette',
    fabric: 'Premium Georgette with Silk Lining',
    tags: 'anarkali,embroidered,suit,festive,women,ethnic',
    isFeatured: true,
    variants: [
      { sku: 'QXK-EAS-PMK-S', size: 'S', color: 'Pastel Pink', colorHex: '#FFB6C1', stock: 18 },
      { sku: 'QXK-EAS-PMK-M', size: 'M', color: 'Pastel Pink', colorHex: '#FFB6C1', stock: 22 },
      { sku: 'QXK-EAS-PMK-L', size: 'L', color: 'Pastel Pink', colorHex: '#FFB6C1', stock: 15 },
    ],
    images: [{ url: img('embroidered-anarkali'), cloudinaryId: 'seed/embroidered-anarkali', isPrimary: true }],
  },
  // ── ETHNIC — LEHENGAS ────────────────────────────────────────────
  {
    slug: 'bridal-lehenga-choli-red-gold',
    name: 'Bridal Lehenga Choli',
    description:
      'Opulent bridal lehenga in rich red velvet with gold zari embroidery. The set includes a heavily embroidered blouse and dupatta. A dream ensemble for your big day.',
    brand: 'Mehndi House',
    categorySlug: 'ethnic-lehengas',
    basePrice: 899900,
    discountedPrice: 699900,
    gstRate: 'RATE_12',
    gender: 'FEMALE',
    material: 'Velvet',
    fabric: 'Premium Velvet with Net Dupatta',
    tags: 'lehenga,bridal,wedding,red,gold,festive,ethnic',
    isFeatured: true,
    variants: [
      { sku: 'QXK-BLC-RED-S', size: 'S', color: 'Bridal Red', colorHex: '#8B0000', stock: 8 },
      { sku: 'QXK-BLC-RED-M', size: 'M', color: 'Bridal Red', colorHex: '#8B0000', stock: 10 },
      { sku: 'QXK-BLC-RED-L', size: 'L', color: 'Bridal Red', colorHex: '#8B0000', stock: 7 },
    ],
    images: [{ url: img('bridal-lehenga-red'), cloudinaryId: 'seed/bridal-lehenga-red', isPrimary: true }],
  },
  // ── ETHNIC — SHERWANIS ───────────────────────────────────────────
  {
    slug: 'sherwani-with-dupatta-ivory',
    name: 'Sherwani with Dupatta',
    description:
      'Elegant ivory sherwani with intricate embroidery on the collar and cuffs. Paired with a coordinated dupatta and churidar. Perfect for weddings, engagements, and festive occasions.',
    brand: 'Manyavar Collection',
    categorySlug: 'ethnic-sherwanis',
    basePrice: 499900,
    discountedPrice: 399900,
    gstRate: 'RATE_12',
    gender: 'MALE',
    material: 'Silk Blend',
    fabric: 'Raw Silk with Zari Border',
    tags: 'sherwani,men,wedding,ethnic,festive,ivory',
    isFeatured: true,
    variants: [
      { sku: 'QXK-SWD-IVR-M', size: 'M', color: 'Ivory', colorHex: '#FFFFF0', stock: 12 },
      { sku: 'QXK-SWD-IVR-L', size: 'L', color: 'Ivory', colorHex: '#FFFFF0', stock: 15 },
      { sku: 'QXK-SWD-IVR-XL', size: 'XL', color: 'Ivory', colorHex: '#FFFFF0', stock: 10 },
    ],
    images: [{ url: img('sherwani-ivory'), cloudinaryId: 'seed/sherwani-ivory', isPrimary: true }],
  },
  // ── ETHNIC — KURTA SETS ──────────────────────────────────────────
  {
    slug: 'cotton-pathani-suit-mens',
    name: 'Cotton Pathani Suit',
    description:
      'Comfortable and stylish cotton Pathani suit. Features a long kurta with side slits and matching salwar. Perfect for Eid, festivals, and casual ethnic wear.',
    brand: 'QuickXKart',
    categorySlug: 'ethnic-kurta-sets',
    basePrice: 129900,
    discountedPrice: 99900,
    gstRate: 'RATE_5',
    gender: 'MALE',
    material: 'Cotton',
    fabric: '100% Pure Cotton',
    tags: 'pathani,kurta,mens,cotton,ethnic,casual',
    isFeatured: false,
    variants: [
      { sku: 'QXK-CPS-WHT-M', size: 'M', color: 'White', colorHex: '#FFFFFF', stock: 25 },
      { sku: 'QXK-CPS-WHT-L', size: 'L', color: 'White', colorHex: '#FFFFFF', stock: 30 },
      { sku: 'QXK-CPS-BEI-M', size: 'M', color: 'Beige', colorHex: '#F5F5DC', stock: 20 },
    ],
    images: [{ url: img('pathani-suit'), cloudinaryId: 'seed/pathani-suit', isPrimary: true }],
  },
  {
    slug: 'chanderi-silk-kurta-set-womens',
    name: 'Chanderi Silk Kurta Set',
    description:
      'Luxurious Chanderi silk kurta set with delicate floral prints. Includes palazzo pants and a gossamer dupatta. A perfect blend of tradition and contemporary style.',
    brand: 'Chanderi Crafts',
    categorySlug: 'ethnic-kurta-sets',
    basePrice: 219900,
    discountedPrice: 169900,
    gstRate: 'RATE_5',
    gender: 'FEMALE',
    material: 'Chanderi Silk',
    fabric: 'Chanderi Silk with Cotton Lining',
    tags: 'chanderi,silk,kurta,set,women,festive,ethnic',
    isFeatured: true,
    variants: [
      { sku: 'QXK-CKS-PEA-S', size: 'S', color: 'Peacock Green', colorHex: '#00827F', stock: 16 },
      { sku: 'QXK-CKS-PEA-M', size: 'M', color: 'Peacock Green', colorHex: '#00827F', stock: 20 },
      { sku: 'QXK-CKS-PEA-L', size: 'L', color: 'Peacock Green', colorHex: '#00827F', stock: 14 },
    ],
    images: [{ url: img('chanderi-kurta-set'), cloudinaryId: 'seed/chanderi-kurta-set', isPrimary: true }],
  },
  // ── WOMEN ────────────────────────────────────────────────────────
  {
    slug: 'bandhani-cotton-kurti',
    name: 'Bandhani Cotton Kurti',
    description:
      'Vibrant bandhani-dyed cotton kurti with traditional tie-dye patterns. Breathable and comfortable for everyday wear. Pairs well with jeans or palazzos.',
    brand: 'Gujarat Threads',
    categorySlug: 'women-kurtis',
    basePrice: 79900,
    discountedPrice: 59900,
    gstRate: 'RATE_5',
    gender: 'FEMALE',
    material: 'Cotton',
    fabric: '100% Soft Cotton',
    tags: 'kurti,bandhani,cotton,casual,women,colorful',
    isFeatured: false,
    variants: [
      { sku: 'QXK-BCK-ORA-S', size: 'S', color: 'Orange', colorHex: '#FF6600', stock: 30 },
      { sku: 'QXK-BCK-ORA-M', size: 'M', color: 'Orange', colorHex: '#FF6600', stock: 35 },
      { sku: 'QXK-BCK-ORA-L', size: 'L', color: 'Orange', colorHex: '#FF6600', stock: 28 },
    ],
    images: [{ url: img('bandhani-kurti'), cloudinaryId: 'seed/bandhani-kurti', isPrimary: true }],
  },
  {
    slug: 'printed-palazzo-set-women',
    name: 'Printed Palazzo Set',
    description:
      'Chic floral-printed rayon palazzo set with a flowy kurta top. Comfortable enough for office and stylish enough for brunch. Available in multiple prints.',
    brand: 'QuickXKart',
    categorySlug: 'women-leggings',
    basePrice: 109900,
    discountedPrice: 84900,
    gstRate: 'RATE_5',
    gender: 'FEMALE',
    material: 'Rayon',
    fabric: '100% Rayon',
    tags: 'palazzo,set,women,floral,casual,printed',
    isFeatured: false,
    variants: [
      { sku: 'QXK-PPS-FLO-S', size: 'S', color: 'Floral Multi', colorHex: '#FF69B4', stock: 22 },
      { sku: 'QXK-PPS-FLO-M', size: 'M', color: 'Floral Multi', colorHex: '#FF69B4', stock: 28 },
    ],
    images: [{ url: img('palazzo-set'), cloudinaryId: 'seed/palazzo-set', isPrimary: true }],
  },
  // ── MEN ──────────────────────────────────────────────────────────
  {
    slug: 'linen-blend-kurta-mens',
    name: 'Linen Blend Kurta',
    description:
      'Smart-casual linen blend kurta with a mandarin collar. Breathable and wrinkle-resistant — goes from office to evening wear effortlessly.',
    brand: 'QuickXKart',
    categorySlug: 'men-kurtas',
    basePrice: 99900,
    discountedPrice: 79900,
    gstRate: 'RATE_5',
    gender: 'MALE',
    material: 'Linen Blend',
    fabric: '55% Linen, 45% Cotton',
    tags: 'kurta,linen,men,casual,festive',
    isFeatured: true,
    variants: [
      { sku: 'QXK-LBK-OFW-M', size: 'M', color: 'Off White', colorHex: '#FAF0E6', stock: 30 },
      { sku: 'QXK-LBK-OFW-L', size: 'L', color: 'Off White', colorHex: '#FAF0E6', stock: 25 },
      { sku: 'QXK-LBK-NAV-M', size: 'M', color: 'Navy', colorHex: '#001F5B', stock: 20 },
    ],
    images: [{ url: img('linen-kurta-men'), cloudinaryId: 'seed/linen-kurta-men', isPrimary: true }],
  },
  {
    slug: 'relaxed-linen-shirt-mens',
    name: 'Relaxed Linen Shirt',
    description:
      'Breezy linen shirt with a relaxed fit and coconut shell buttons. Perfect for beach vacations, casual Fridays, and summer outings.',
    brand: 'QuickXKart',
    categorySlug: 'men-shirts',
    basePrice: 109900,
    discountedPrice: 84900,
    gstRate: 'RATE_5',
    gender: 'MALE',
    material: 'Linen',
    fabric: '100% Pure Linen',
    tags: 'shirt,linen,men,casual,summer',
    isFeatured: false,
    variants: [
      { sku: 'QXK-RLS-BLU-M', size: 'M', color: 'Sky Blue', colorHex: '#87CEEB', stock: 28 },
      { sku: 'QXK-RLS-BLU-L', size: 'L', color: 'Sky Blue', colorHex: '#87CEEB', stock: 22 },
      { sku: 'QXK-RLS-WHT-M', size: 'M', color: 'White', colorHex: '#FFFFFF', stock: 30 },
    ],
    images: [{ url: img('linen-shirt'), cloudinaryId: 'seed/linen-shirt', isPrimary: true }],
  },
  {
    slug: 'classic-white-tee-mens',
    name: 'Classic White Tee',
    description:
      'Essential 200 GSM combed cotton crew-neck T-shirt. Pre-shrunk, fade-resistant, and built to last. A wardrobe staple that pairs with everything.',
    brand: 'QuickXKart',
    categorySlug: 'men-t-shirts',
    basePrice: 49900,
    discountedPrice: 39900,
    gstRate: 'RATE_5',
    gender: 'MALE',
    material: 'Cotton',
    fabric: '100% Combed Cotton, 200 GSM',
    tags: 'tshirt,white,men,casual,basic,cotton',
    isFeatured: false,
    variants: [
      { sku: 'QXK-CWT-WHT-S', size: 'S', color: 'White', colorHex: '#FFFFFF', stock: 50 },
      { sku: 'QXK-CWT-WHT-M', size: 'M', color: 'White', colorHex: '#FFFFFF', stock: 60 },
      { sku: 'QXK-CWT-WHT-L', size: 'L', color: 'White', colorHex: '#FFFFFF', stock: 55 },
      { sku: 'QXK-CWT-BLK-M', size: 'M', color: 'Black', colorHex: '#000000', stock: 48 },
    ],
    images: [{ url: img('white-tee'), cloudinaryId: 'seed/white-tee', isPrimary: true }],
  },
  // ── WESTERN ──────────────────────────────────────────────────────
  {
    slug: 'slim-fit-chinos-mens',
    name: 'Slim Fit Chinos',
    description:
      'Clean-cut slim-fit chinos in stretch cotton twill. Versatile enough for office, date night, or a casual weekend. Available in classic neutral shades.',
    brand: 'QuickXKart',
    categorySlug: 'western-jeans',
    basePrice: 129900,
    discountedPrice: 99900,
    gstRate: 'RATE_12',
    gender: 'MALE',
    material: 'Cotton Twill',
    fabric: '97% Cotton, 3% Elastane',
    tags: 'chinos,slim,men,western,office,casual',
    isFeatured: false,
    variants: [
      { sku: 'QXK-SFC-KHA-30', size: 'M', color: 'Khaki', colorHex: '#C3B091', stock: 25 },
      { sku: 'QXK-SFC-KHA-32', size: 'L', color: 'Khaki', colorHex: '#C3B091', stock: 20 },
      { sku: 'QXK-SFC-NAV-32', size: 'L', color: 'Navy', colorHex: '#001F5B', stock: 18 },
    ],
    images: [{ url: img('slim-chinos'), cloudinaryId: 'seed/slim-chinos', isPrimary: true }],
  },
  {
    slug: 'high-rise-skinny-jeans-womens',
    name: 'High-Rise Skinny Jeans',
    description:
      'Flattering high-rise skinny jeans with a four-way stretch fabric. Hugs your curves in all the right places. The perfect everyday denim.',
    brand: 'QuickXKart',
    categorySlug: 'western-jeans',
    basePrice: 149900,
    discountedPrice: 119900,
    gstRate: 'RATE_12',
    gender: 'FEMALE',
    material: 'Denim',
    fabric: '92% Cotton, 6% Polyester, 2% Elastane',
    tags: 'jeans,skinny,women,western,denim,high-rise',
    isFeatured: true,
    variants: [
      { sku: 'QXK-HRJ-BLU-26', size: 'S', color: 'Blue Wash', colorHex: '#4682B4', stock: 30 },
      { sku: 'QXK-HRJ-BLU-28', size: 'M', color: 'Blue Wash', colorHex: '#4682B4', stock: 35 },
      { sku: 'QXK-HRJ-BLK-28', size: 'M', color: 'Black', colorHex: '#1C1C1C', stock: 28 },
    ],
    images: [{ url: img('skinny-jeans'), cloudinaryId: 'seed/skinny-jeans', isPrimary: true }],
  },
  {
    slug: 'oversized-graphic-hoodie',
    name: 'Oversized Graphic Hoodie',
    description:
      'Ultra-soft 380 GSM fleece hoodie with a bold India-inspired graphic print on the back. The kind of hoodie you never want to take off.',
    brand: 'QuickXKart',
    categorySlug: 'western-hoodies',
    basePrice: 179900,
    discountedPrice: 139900,
    gstRate: 'RATE_12',
    gender: 'UNISEX',
    material: 'Fleece',
    fabric: '80% Cotton, 20% Polyester, 380 GSM',
    tags: 'hoodie,graphic,oversized,unisex,western,cozy',
    isFeatured: true,
    variants: [
      { sku: 'QXK-OGH-CHC-S', size: 'S', color: 'Charcoal', colorHex: '#36454F', stock: 22 },
      { sku: 'QXK-OGH-CHC-M', size: 'M', color: 'Charcoal', colorHex: '#36454F', stock: 30 },
      { sku: 'QXK-OGH-CHC-L', size: 'L', color: 'Charcoal', colorHex: '#36454F', stock: 25 },
    ],
    images: [{ url: img('graphic-hoodie'), cloudinaryId: 'seed/graphic-hoodie', isPrimary: true }],
  },
  {
    slug: 'crop-top-set-women',
    name: 'Crop Top Co-ord Set',
    description:
      'Trendy ribbed knit crop top and high-waist skirt co-ord set. Mix and match or wear together for an effortlessly chic look.',
    brand: 'QuickXKart',
    categorySlug: 'western-tops',
    basePrice: 89900,
    discountedPrice: 69900,
    gstRate: 'RATE_12',
    gender: 'FEMALE',
    material: 'Ribbed Knit',
    fabric: '65% Cotton, 35% Polyester',
    tags: 'crop-top,set,women,western,coord,ribbed',
    isFeatured: false,
    variants: [
      { sku: 'QXK-CTS-STO-XS', size: 'XS', color: 'Stone', colorHex: '#918E85', stock: 20 },
      { sku: 'QXK-CTS-STO-S', size: 'S', color: 'Stone', colorHex: '#918E85', stock: 25 },
      { sku: 'QXK-CTS-BLK-S', size: 'S', color: 'Black', colorHex: '#000000', stock: 22 },
    ],
    images: [{ url: img('crop-top-set'), cloudinaryId: 'seed/crop-top-set', isPrimary: true }],
  },
  {
    slug: 'flared-maxi-dress-women',
    name: 'Flared Maxi Dress',
    description:
      'Romantic flared maxi dress in flowy crepe fabric with a deep V-neckline and ruffled sleeves. Goes from garden parties to dinner dates.',
    brand: 'QuickXKart',
    categorySlug: 'western-dresses',
    basePrice: 169900,
    discountedPrice: 129900,
    gstRate: 'RATE_12',
    gender: 'FEMALE',
    material: 'Crepe',
    fabric: '100% Polyester Crepe',
    tags: 'maxi,dress,women,western,flared,romantic',
    isFeatured: true,
    variants: [
      { sku: 'QXK-FMD-DUS-XS', size: 'XS', color: 'Dusty Rose', colorHex: '#DCAE96', stock: 18 },
      { sku: 'QXK-FMD-DUS-S', size: 'S', color: 'Dusty Rose', colorHex: '#DCAE96', stock: 22 },
      { sku: 'QXK-FMD-SAG-S', size: 'S', color: 'Sage Green', colorHex: '#B2AC88', stock: 16 },
    ],
    images: [{ url: img('maxi-dress'), cloudinaryId: 'seed/maxi-dress', isPrimary: true }],
  },
  {
    slug: 'denim-jacket-unisex',
    name: 'Classic Denim Jacket',
    description:
      'Timeless unisex denim jacket with a slightly oversized cut. Features classic chest pockets and a button-down front. Style it open over kurtas or with jeans.',
    brand: 'QuickXKart',
    categorySlug: 'western-jackets',
    basePrice: 249900,
    discountedPrice: 199900,
    gstRate: 'RATE_12',
    gender: 'UNISEX',
    material: 'Denim',
    fabric: '100% Cotton Denim, 12 oz',
    tags: 'denim,jacket,unisex,western,classic',
    isFeatured: false,
    variants: [
      { sku: 'QXK-DJU-MDW-S', size: 'S', color: 'Mid Wash', colorHex: '#5B7FA6', stock: 20 },
      { sku: 'QXK-DJU-MDW-M', size: 'M', color: 'Mid Wash', colorHex: '#5B7FA6', stock: 25 },
      { sku: 'QXK-DJU-MDW-L', size: 'L', color: 'Mid Wash', colorHex: '#5B7FA6', stock: 18 },
    ],
    images: [{ url: img('denim-jacket'), cloudinaryId: 'seed/denim-jacket', isPrimary: true }],
  },
  // ── KIDS ─────────────────────────────────────────────────────────
  {
    slug: 'kids-dhoti-kurta-set',
    name: 'Kids Dhoti Kurta Set',
    description:
      'Adorable festive dhoti-kurta set for boys in soft cotton. Easy-to-wear elastic-waist dhoti and embroidered kurta. Perfect for Diwali, Dussehra, and family functions.',
    brand: 'Little Stars',
    categorySlug: 'kids-boys',
    basePrice: 79900,
    discountedPrice: 59900,
    gstRate: 'RATE_5',
    gender: 'KIDS',
    material: 'Cotton',
    fabric: '100% Soft Cotton',
    tags: 'kids,boys,dhoti,kurta,festive,ethnic',
    isFeatured: false,
    variants: [
      { sku: 'QXK-KDK-YEL-S', size: 'S', color: 'Yellow', colorHex: '#FFD700', stock: 30 },
      { sku: 'QXK-KDK-YEL-M', size: 'M', color: 'Yellow', colorHex: '#FFD700', stock: 25 },
    ],
    images: [{ url: img('kids-dhoti-kurta'), cloudinaryId: 'seed/kids-dhoti-kurta', isPrimary: true }],
  },
  {
    slug: 'kids-lehenga-choli-girls',
    name: 'Kids Lehenga Choli',
    description:
      'Charming lehenga choli for girls with embroidered blouse and flared skirt. Soft on the skin, easy to wear, and built for hours of festive dancing.',
    brand: 'Little Stars',
    categorySlug: 'kids-girls',
    basePrice: 99900,
    discountedPrice: 74900,
    gstRate: 'RATE_5',
    gender: 'KIDS',
    material: 'Net with Satin Lining',
    fabric: 'Outer: Net | Lining: Satin',
    tags: 'kids,girls,lehenga,festive,ethnic',
    isFeatured: false,
    variants: [
      { sku: 'QXK-KLC-PIN-S', size: 'S', color: 'Pink', colorHex: '#FF69B4', stock: 20 },
      { sku: 'QXK-KLC-PIN-M', size: 'M', color: 'Pink', colorHex: '#FF69B4', stock: 18 },
    ],
    images: [{ url: img('kids-lehenga'), cloudinaryId: 'seed/kids-lehenga', isPrimary: true }],
  },
  // ── ACCESSORIES ──────────────────────────────────────────────────
  {
    slug: 'silk-blend-dupatta',
    name: 'Silk Blend Dupatta',
    description:
      'Graceful silk-blend dupatta with hand-painted border and delicate zari trim. Elevate any ethnic outfit instantly.',
    brand: 'QuickXKart',
    categorySlug: 'accessories-bags',
    basePrice: 59900,
    discountedPrice: 44900,
    gstRate: 'RATE_5',
    gender: 'FEMALE',
    material: 'Silk Blend',
    fabric: '60% Silk, 40% Viscose',
    tags: 'dupatta,silk,accessories,ethnic,women',
    isFeatured: false,
    variants: [
      { sku: 'QXK-SBD-MAG-FREE', size: 'FREE_SIZE', color: 'Magenta', colorHex: '#FF00FF', stock: 35 },
      { sku: 'QXK-SBD-GOL-FREE', size: 'FREE_SIZE', color: 'Golden', colorHex: '#FFD700', stock: 30 },
    ],
    images: [{ url: img('silk-dupatta'), cloudinaryId: 'seed/silk-dupatta', isPrimary: true }],
  },
  // ── SALE ─────────────────────────────────────────────────────────
  {
    slug: 'sale-heavy-embroidered-saree',
    name: 'Heavy Embroidered Saree',
    description:
      'Gorgeous heavy embroidered saree — originally ₹2999, now at a massive 50% discount! Premium georgette base with dense threadwork. Stock is limited.',
    brand: 'Heritage Weaves',
    categorySlug: 'ethnic-sarees',
    basePrice: 299900,
    discountedPrice: 149900,
    gstRate: 'RATE_5',
    gender: 'FEMALE',
    material: 'Georgette',
    fabric: 'Premium Georgette',
    tags: 'saree,embroidered,sale,women,festive,discount',
    isFeatured: true,
    variants: [
      { sku: 'QXK-HES-MAR-FREE', size: 'FREE_SIZE', color: 'Maroon', colorHex: '#800000', stock: 10 },
      { sku: 'QXK-HES-TEA-FREE', size: 'FREE_SIZE', color: 'Teal', colorHex: '#008080', stock: 8 },
    ],
    images: [{ url: img('embroidered-saree-sale'), cloudinaryId: 'seed/embroidered-saree-sale', isPrimary: true }],
  },
  {
    slug: 'sale-mens-festive-kurta',
    name: "Men's Festive Kurta",
    description:
      'Premium festive kurta with subtle threadwork, now at 55% off. Straight-fit with side slits. Perfect for Diwali, Eid, and weddings.',
    brand: 'QuickXKart',
    categorySlug: 'ethnic-kurta-sets',
    basePrice: 199900,
    discountedPrice: 89900,
    gstRate: 'RATE_5',
    gender: 'MALE',
    material: 'Silk Cotton',
    fabric: '70% Cotton, 30% Silk',
    tags: 'kurta,men,festive,sale,ethnic,discount',
    isFeatured: true,
    variants: [
      { sku: 'QXK-MFK-BUR-M', size: 'M', color: 'Burgundy', colorHex: '#800020', stock: 20 },
      { sku: 'QXK-MFK-BUR-L', size: 'L', color: 'Burgundy', colorHex: '#800020', stock: 18 },
      { sku: 'QXK-MFK-DGR-M', size: 'M', color: 'Dark Green', colorHex: '#006400', stock: 15 },
    ],
    images: [{ url: img('festive-kurta-sale'), cloudinaryId: 'seed/festive-kurta-sale', isPrimary: true }],
  },
  {
    slug: 'sale-womens-designer-kurti',
    name: "Women's Designer Kurti",
    description:
      'Stylish designer kurti with asymmetric hem and contrast piping — now at 58% off! Wear with leggings, jeans, or palazzos.',
    brand: 'QuickXKart',
    categorySlug: 'women-kurtis',
    basePrice: 129900,
    discountedPrice: 54900,
    gstRate: 'RATE_5',
    gender: 'FEMALE',
    material: 'Poly Crepe',
    fabric: '100% Poly Crepe',
    tags: 'kurti,women,sale,designer,casual,discount',
    isFeatured: true,
    variants: [
      { sku: 'QXK-WDK-IND-S', size: 'S', color: 'Indigo', colorHex: '#4B0082', stock: 22 },
      { sku: 'QXK-WDK-IND-M', size: 'M', color: 'Indigo', colorHex: '#4B0082', stock: 26 },
      { sku: 'QXK-WDK-COR-S', size: 'S', color: 'Coral', colorHex: '#FF6B6B', stock: 18 },
    ],
    images: [{ url: img('designer-kurti-sale'), cloudinaryId: 'seed/designer-kurti-sale', isPrimary: true }],
  },
  {
    slug: 'sale-unisex-sweatshirt',
    name: 'Unisex Heritage Sweatshirt',
    description:
      'Cozy 320 GSM sweatshirt featuring India-inspired heritage print — now at 53% off! Brushed fleece interior, ribbed cuffs and hem.',
    brand: 'QuickXKart',
    categorySlug: 'western-hoodies',
    basePrice: 149900,
    discountedPrice: 69900,
    gstRate: 'RATE_12',
    gender: 'UNISEX',
    material: 'Cotton Fleece',
    fabric: '80% Cotton, 20% Polyester, 320 GSM',
    tags: 'sweatshirt,unisex,western,sale,cozy,discount',
    isFeatured: false,
    variants: [
      { sku: 'QXK-UHS-OLI-S', size: 'S', color: 'Olive', colorHex: '#556B2F', stock: 25 },
      { sku: 'QXK-UHS-OLI-M', size: 'M', color: 'Olive', colorHex: '#556B2F', stock: 30 },
      { sku: 'QXK-UHS-OLI-L', size: 'L', color: 'Olive', colorHex: '#556B2F', stock: 22 },
    ],
    images: [{ url: img('sweatshirt-sale'), cloudinaryId: 'seed/sweatshirt-sale', isPrimary: true }],
  },
];

async function main() {
  console.log('🌱 Seeding QuickXKart database...\n');

  // ── 1. Admin User ────────────────────────────────────────────────────────────
  const adminEmail = process.env['ADMIN_EMAIL'] ?? 'admin@quickxkart.com';
  const adminPassword = process.env['ADMIN_PASSWORD'] ?? 'Admin@12345';

  let admin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (admin) {
    console.log(`⚠️  Admin user already exists: ${adminEmail}`);
  } else {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    admin = await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash,
        name: 'QuickXKart Admin',
        role: 'ADMIN',
        isVerified: true,
      },
    });
    console.log(`✅ Admin created: ${admin.email} / ${adminPassword}`);
  }

  // ── 2. Demo Customer ─────────────────────────────────────────────────────────
  const demoEmail = 'demo.customer@quickxkart.com';
  let demo = await prisma.user.findUnique({ where: { email: demoEmail } });
  if (!demo) {
    const demoHash = await bcrypt.hash('Demo@12345', 12);
    demo = await prisma.user.create({
      data: {
        email: demoEmail,
        passwordHash: demoHash,
        name: 'Demo Customer',
        phone: '+919876543210',
        role: 'CUSTOMER',
        isVerified: true,
      },
    });
    console.log(`✅ Demo customer created: ${demo.email} / Demo@12345`);
  } else {
    console.log(`⚠️  Demo customer already exists: ${demoEmail}`);
  }

  // ── 3. Categories ────────────────────────────────────────────────────────────
  const rootCategories = [
    { name: 'Men', slug: 'men', sortOrder: 1, imageUrl: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=800&auto=format&fit=crop&q=80' },
    { name: 'Women', slug: 'women', sortOrder: 2, imageUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&auto=format&fit=crop&q=80' },
    { name: 'Kids', slug: 'kids', sortOrder: 3, imageUrl: 'https://images.unsplash.com/photo-1519457431-44ccd64a579b?w=800&auto=format&fit=crop&q=80' },
    { name: 'Accessories', slug: 'accessories', sortOrder: 4, imageUrl: 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=800&auto=format&fit=crop&q=80' },
    { name: 'Footwear', slug: 'footwear', sortOrder: 5, imageUrl: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&auto=format&fit=crop&q=80' },
    { name: 'Ethnic', slug: 'ethnic', sortOrder: 6, imageUrl: 'https://images.unsplash.com/photo-1610030470211-ee7c10b42fbd?w=800&auto=format&fit=crop&q=80' },
    { name: 'Western', slug: 'western', sortOrder: 7, imageUrl: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&auto=format&fit=crop&q=80' },
    { name: 'Sale', slug: 'sale', sortOrder: 8, imageUrl: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=800&auto=format&fit=crop&q=80' },
  ];

  const subcategories: Record<string, string[]> = {
    men: ['T-Shirts', 'Shirts', 'Jeans', 'Trousers', 'Kurtas', 'Jackets'],
    women: ['Dresses', 'Tops', 'Sarees', 'Kurtis', 'Leggings', 'Jackets'],
    kids: ['Boys', 'Girls', 'Infants'],
    accessories: ['Bags', 'Belts', 'Watches', 'Sunglasses'],
    ethnic: ['Sarees', 'Lehengas', 'Anarkalis', 'Sherwanis', 'Kurta Sets'],
    western: ['Jeans', 'Tops', 'Dresses', 'Jackets', 'Hoodies'],
  };

  for (const cat of rootCategories) {
    let root = await prisma.category.findUnique({ where: { slug: cat.slug } });
    if (!root) {
      root = await prisma.category.create({ data: cat });
      console.log(`✅ Category Created: ${root.name}`);
    } else {
      root = await prisma.category.update({
        where: { id: root.id },
        data: { imageUrl: cat.imageUrl || null },
      });
      console.log(`✅ Category Updated: ${root.name}`);
    }
    const subs = subcategories[cat.slug] ?? [];
    for (let i = 0; i < subs.length; i++) {
      const subName = subs[i]!;
      const subSlug = `${cat.slug}-${subName.toLowerCase().replace(/\s+/g, '-')}`;
      const existingSub = await prisma.category.findUnique({ where: { slug: subSlug } });
      if (!existingSub) {
        await prisma.category.create({
          data: { name: subName, slug: subSlug, parentId: root.id, sortOrder: i + 1 },
        });
        console.log(`   └─ ${subName} (${subSlug})`);
      }
    }
  }

  // ── 4. Products ──────────────────────────────────────────────────────────────
  let firstProductId: number | null = null;
  let firstVariantId: number | null = null;
  let firstVariantSku: string | null = null;
  let firstProductPrice: number | null = null;

  for (const sp of SAMPLE_PRODUCTS) {
    const existing = await prisma.product.findUnique({ where: { slug: sp.slug } });
    if (existing) {
      console.log(`⚠️  Product exists: ${sp.slug}`);
      if (firstProductId === null) {
        const v = await prisma.productVariant.findFirst({ where: { productId: existing.id } });
        if (v) {
          firstProductId = existing.id;
          firstVariantId = v.id;
          firstVariantSku = v.sku;
          firstProductPrice = (existing.discountedPrice ?? existing.basePrice) + v.additionalPrice;
        }
      }
      continue;
    }

    const cat = await prisma.category.findUnique({ where: { slug: sp.categorySlug } });
    if (!cat) {
      console.log(`   ⚠️  Skipping ${sp.slug} — category ${sp.categorySlug} not found`);
      continue;
    }

    const created = await prisma.product.create({
      data: {
        slug: sp.slug,
        name: sp.name,
        description: sp.description,
        brand: sp.brand,
        categoryId: cat.id,
        basePrice: sp.basePrice,
        discountedPrice: sp.discountedPrice ?? null,
        gstRate: sp.gstRate,
        gender: sp.gender,
        material: sp.material,
        fabric: sp.fabric ?? null,
        tags: sp.tags,
        isFeatured: sp.isFeatured,
        productvariant: {
          create: sp.variants.map((v) => ({
            sku: v.sku,
            size: v.size,
            color: v.color,
            colorHex: v.colorHex ?? null,
            stock: v.stock,
            additionalPrice: v.additionalPrice ?? 0,
          })),
        },
        productimage: {
          create: sp.images.map((img, idx) => ({
            url: img.url,
            cloudinaryId: img.cloudinaryId,
            isPrimary: img.isPrimary,
            sortOrder: idx,
          })),
        },
      },
      include: { productvariant: true },
    });
    console.log(`✅ Product: ${created.name} (${created.productvariant.length} variants)`);

    if (firstProductId === null && created.productvariant.length > 0) {
      const v = created.productvariant[0]!;
      firstProductId = created.id;
      firstVariantId = v.id;
      firstVariantSku = v.sku;
      firstProductPrice = (created.discountedPrice ?? created.basePrice) + v.additionalPrice;
    }
  }

  // ── 5. Coupons ───────────────────────────────────────────────────────────────
  const validUntil = new Date();
  validUntil.setFullYear(validUntil.getFullYear() + 1);

  const couponSeeds = [
    {
      code: 'WELCOME10',
      type: 'PERCENTAGE' as const,
      value: 1000,
      minOrderValue: 99900,
      maxDiscount: 50000,
      perUserLimit: 1,
      description: '10% off your first order (max ₹500)',
    },
    {
      code: 'FLAT100',
      type: 'FLAT' as const,
      value: 10000,
      minOrderValue: 49900,
      perUserLimit: 5,
      description: '₹100 off on orders above ₹499',
    },
    {
      code: 'FESTIVE25',
      type: 'PERCENTAGE' as const,
      value: 2500,
      minOrderValue: 199900,
      maxDiscount: 75000,
      perUserLimit: 2,
      description: '25% off on orders above ₹1999 (max ₹750)',
    },
  ];

  for (const c of couponSeeds) {
    const existing = await prisma.coupon.findUnique({ where: { code: c.code } });
    if (existing) {
      console.log(`⚠️  Coupon exists: ${c.code}`);
      continue;
    }
    await prisma.coupon.create({
      data: {
        code: c.code,
        type: c.type,
        value: c.value,
        minOrderValue: c.minOrderValue,
        maxDiscount: 'maxDiscount' in c ? c.maxDiscount : null,
        perUserLimit: c.perUserLimit,
        validFrom: new Date(),
        validUntil,
        isActive: true,
        description: c.description,
      },
    });
    console.log(`✅ Coupon: ${c.code} — ${c.description}`);
  }

  // ── 6. Sample Delivered Order + Approved Review ──────────────────────────────
  if (
    demo &&
    firstProductId !== null &&
    firstVariantId !== null &&
    firstVariantSku !== null &&
    firstProductPrice !== null
  ) {
    const existingReview = await prisma.review.findFirst({
      where: { userId: demo.id, productId: firstProductId },
    });
    if (existingReview) {
      console.log(`⚠️  Demo review already exists`);
    } else {
      let address = await prisma.address.findFirst({
        where: { userId: demo.id, isDefault: true },
      });
      if (!address) {
        address = await prisma.address.create({
          data: {
            userId: demo.id,
            label: 'Home',
            type: 'HOME',
            fullName: demo.name,
            phone: '+919876543210',
            line1: '123 MG Road',
            line2: 'Suite 4B',
            city: 'Bengaluru',
            state: 'Karnataka',
            pincode: '560001',
            isDefault: true,
          },
        });
      }

      const product = await prisma.product.findUniqueOrThrow({ where: { id: firstProductId } });
      const variant = await prisma.productVariant.findUniqueOrThrow({ where: { id: firstVariantId } });

      const unitPrice = firstProductPrice;
      const quantity = 1;
      const itemTotal = unitPrice * quantity;
      const gstRateValue = product.gstRate === 'RATE_5' ? 5 : 12;
      const gstAmount = Math.round(itemTotal - itemTotal / (1 + gstRateValue / 100));
      const subtotal = itemTotal - gstAmount;

      const order = await prisma.order.create({
        data: {
          userId: demo.id,
          addressId: address.id,
          status: 'DELIVERED',
          paymentStatus: 'PAID',
          paymentProvider: 'COD',
          subtotal,
          gstAmount,
          discountAmount: 0,
          shippingAmount: 0,
          total: itemTotal,
          deliveredAt: new Date(),
          items: {
            create: {
              productId: product.id,
              variantId: variant.id,
              productName: product.name,
              variantSku: firstVariantSku,
              size: variant.size,
              color: variant.color,
              quantity,
              unitPrice,
              gstRate: gstRateValue,
              gstAmount,
              total: itemTotal,
            },
          },
          statusHistory: {
            createMany: {
              data: [
                { fromStatus: null, toStatus: 'PENDING', changedById: demo.id, notes: 'Seed: order placed' },
                { fromStatus: 'PENDING', toStatus: 'CONFIRMED', changedById: admin.id, notes: 'Seed: confirmed' },
                { fromStatus: 'CONFIRMED', toStatus: 'PROCESSING', changedById: admin.id },
                { fromStatus: 'PROCESSING', toStatus: 'SHIPPED', changedById: admin.id },
                { fromStatus: 'SHIPPED', toStatus: 'DELIVERED', changedById: admin.id },
              ],
            },
          },
        },
        include: { items: true },
      });
      const orderItem = order.items[0]!;

      const review = await prisma.review.create({
        data: {
          userId: demo.id,
          productId: product.id,
          orderItemId: orderItem.id,
          rating: 5,
          title: 'Absolutely loved it!',
          comment: 'The fabric quality is exceptional and the fit is perfect. Shipped in 2 days. Will definitely buy again!',
          status: 'APPROVED',
        },
      });

      const agg = await prisma.review.aggregate({
        where: { productId: product.id, status: 'APPROVED' },
        _avg: { rating: true },
        _count: { _all: true },
      });
      await prisma.product.update({
        where: { id: product.id },
        data: {
          averageRating: agg._avg.rating ?? 0,
          reviewCount: agg._count._all,
        },
      });

      console.log(`✅ Sample order #${order.id} (DELIVERED) + APPROVED review (${review.rating}/5)`);
    }
  }

  console.log('\n🎉 Seeding complete! QuickXKart is ready with 25 Indian clothing products.');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
