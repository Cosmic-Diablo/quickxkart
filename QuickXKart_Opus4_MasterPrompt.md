# QuickXKart Backend — Master Prompt for Claude Opus 4
### Indian Fashion E-Commerce | Express 5 + TypeScript + Prisma 7 + MySQL
### Version: 1.0 | Use this as a single context drop into Opus 4

---

## ⚠️ MANDATORY FIRST STEP — VERSION SAFETY

Before writing or editing ANY `package.json`, `package-lock.json`, or install command:

1. **Web search** every non-trivial dependency: `"<pkg> npm latest version"` AND `"<pkg> CVE"`.
2. Confirm with `npm show <pkg> version` in terminal when shell is available.
3. State what you verified in your reply — never silently invent versions.
4. Use `^` ranges in `package.json` unless pinning a specifically verified release.
5. Run `npm audit` after every install. Fix ALL high/critical before moving on.
6. **Never copy version numbers from this document** — they are illustrative only.

---

## 0. PROJECT OVERVIEW

**Project name:** QuickXKart  
**Type:** Indian fashion e-commerce platform (clothing, 100k+ SKU scale)  
**Market:** India only — all pricing in INR, GST-compliant, Indian payment gateways  
**Backend:** Express 5 + TypeScript (strict) + Prisma 7 + MySQL  
**Database host:** Self-hosted MySQL on KVM2 VPS (currently localhost for development)  
**Frontend:** Separate React app hosted on Vercel (NOT in this repo — backend is API-only)  
**Auth:** Email/password only (no OAuth for now)  
**Payment:** Razorpay (primary), abstracted so PhonePe/Paytm can be added later  
**Media:** Cloudinary (image upload/delete)  
**Email:** Nodemailer + SMTP (or Resend as SMTP relay)  
**Product data source:** Admin uploads XLSX or CSV files to bulk-import products (no scraper)

---

## 1. WHAT ALREADY EXISTS (do not rebuild — audit and extend)

A previous session built the following. Treat this as the starting skeleton. Your job is to audit it, fix any gaps, and add all missing modules listed in Section 3.

```
backend/src/
├── app.ts
├── server.ts
├── config/
│   ├── env.ts              (Zod-validated environment)
│   ├── db.ts               (Prisma 7 + @prisma/adapter-mariadb)
│   ├── cloudinary.ts
│   └── logger.ts           (Winston)
├── middleware/
│   ├── errorHandler.ts
│   ├── requireAuth.ts      (JWT Bearer)
│   ├── validate.ts         (Zod factory)
│   ├── roleGuard.ts        (ADMIN/CUSTOMER)
│   └── assertOwnership.ts  (IDOR prevention — 404 not 403)
├── utils/
│   ├── jwt.ts              (HS256, access 15m, refresh 7d)
│   ├── tokenCompare.ts     (crypto.timingSafeEqual)
│   ├── pagination.ts       (offset pagination)
│   └── slugify.ts          (collision-safe slugs)
├── services/
│   ├── gst.service.ts      (5%/12% GST thresholds)
│   ├── sku.service.ts      (transactional stock reservation)
│   ├── search.service.ts   (MySQL FULLTEXT BOOLEAN MODE)
│   └── payment.service.ts  (provider abstraction — NOT yet wired to Razorpay)
└── modules/
    ├── auth/               (register, login, refresh, logout)
    ├── users/              (profile + address CRUD)
    ├── products/           (catalog, filters, search, featured)
    ├── categories/         (tree — 3 levels)
    ├── variants/           (SKU management)
    ├── cart/               (cart + GST breakdown)
    ├── orders/             (transactional placement + cancellation)
    ├── media/              (Cloudinary upload/delete)
    └── admin/              (order management + low-stock alerts)
```

**Known gaps from the previous build (fix these):**
- `payment.service.ts` is an abstraction only — Razorpay is NOT wired up
- No email service exists (no nodemailer, no SMTP config)
- No `GET /health` or `GET /ready` endpoints
- No product bulk import (XLSX/CSV)
- No reviews/ratings module
- No coupon/discount module
- No wishlist module
- No return/refund workflow (only basic cancellation exists)
- No customer notification system (email on order events)
- `npm audit` reported 3 moderate vulnerabilities — investigate and resolve

---

## 2. TECH STACK (verify all versions before using)

| Layer | Package(s) | Notes |
|-------|-----------|-------|
| Runtime | Node.js Active LTS | Search nodejs.org for current LTS |
| Framework | express@5 | Search + `npm show express version` |
| Language | typescript (strict) | `"strict": true` in tsconfig |
| ORM | prisma, @prisma/client | Prisma 7 — use `prisma.config.ts` pattern |
| MySQL adapter | @prisma/adapter-mariadb | Official adapter for MySQL/MariaDB in Prisma 7 |
| Validation | zod | Search latest stable |
| Auth | jsonwebtoken, @types/jsonwebtoken | Search + advisory check |
| Hashing | bcrypt, @types/bcrypt | Use native bcrypt (not bcryptjs) for better perf |
| Security headers | helmet | Search + advisory |
| CORS | cors | Explicit origin allowlist |
| Rate limiting | express-rate-limit | Per-route limits |
| Logging | winston | Dev: colorized console, Prod: JSON to file |
| Monitoring | @sentry/node | Error tracking with data scrubbing |
| Email | nodemailer, @types/nodemailer | SMTP-based |
| Payment | razorpay | Official Razorpay SDK |
| Media | cloudinary | SDK v2 |
| File parsing | xlsx (SheetJS), csv-parse | For XLSX/CSV product import |
| Scheduling | node-cron | Background jobs |
| HTTP (internal) | — | No Axios server-side; use native fetch or node:http |
| Env | dotenv | Loaded before Zod env parse |

---

## 3. COMPLETE MODULE LIST — BUILD ALL OF THESE

### 3.1 Existing modules to AUDIT and FIX:

**auth/**
- Verify: register, login with bcrypt, JWT access+refresh, rotation+breach detection, logout (revoke token)
- Fix if missing: refresh token stored as bcrypt hash in DB, generic error messages (no email enumeration), account lockout after 5 failed attempts (lock 15 min)
- Add: `POST /auth/forgot-password` → email OTP/link; `POST /auth/reset-password`; `POST /auth/verify-email`

**users/**
- Verify: GET/PATCH /users/me, address CRUD (add/edit/delete/set-default), all queries filtered by userId
- Fix if missing: `GET /users/me/export` (GDPR-style data export)

**products/**
- Verify: list with filters (category, price range, size, color, gender), FULLTEXT search, pagination, featured flag, soft delete
- Fix: ensure search uses MySQL FULLTEXT BOOLEAN MODE correctly with index

**categories/**
- Verify: 3-level tree (parent → child → grandchild), slug-based lookup, admin CRUD

**variants/**
- Verify: SKU management, stock quantity, size/color attributes, transactional stock reservation on order

**cart/**
- Verify: add/update/remove items, cart total with GST breakdown (per-item and total), guest cart migration on login

**orders/**
- Verify: transactional placement (stock deducted atomically), order state machine:
  `PENDING → CONFIRMED → PROCESSING → SHIPPED → DELIVERED → CANCELLED → REFUNDED`
- Fix: cancellation only allowed on PENDING/CONFIRMED; refund only on DELIVERED
- Add: admin can update order status manually

**media/**
- Verify: upload to Cloudinary (signed), delete from Cloudinary, return secure_url

**admin/**
- Verify: list all orders (with filters), low-stock alerts (variants with qty < threshold)
- Add: dashboard stats endpoint — total orders, revenue today/week/month, top products, new users

---

### 3.2 NEW modules to BUILD from scratch:

#### A. Payment Module — `/modules/payment/`

Wire up Razorpay properly. The payment.service.ts abstraction exists — implement it.

```
POST   /payment/create-order        → Create Razorpay order, return orderId + amount + key
POST   /payment/verify              → Verify Razorpay signature (HMAC-SHA256), mark order CONFIRMED
POST   /payment/webhook             → Razorpay webhook handler (raw body, verify X-Razorpay-Signature)
GET    /payment/orders/:id/status   → Get payment status for an order
```

Rules:
- NEVER trust client-sent amount — always fetch order amount from your DB
- Signature verification: `HMAC-SHA256(razorpay_order_id + "|" + razorpay_payment_id, RAZORPAY_KEY_SECRET)`
- Webhook endpoint: use `express.raw()` middleware ONLY for this route (not json())
- On successful payment: deduct stock atomically (Prisma transaction), send confirmation email
- On failed payment: restore any reserved stock, mark payment_status = FAILED

#### B. Reviews Module — `/modules/reviews/`

```
POST   /products/:productId/reviews     → Add review (auth required, must have DELIVERED order for this product)
GET    /products/:productId/reviews     → List reviews (public, paginated)
PATCH  /reviews/:id                     → Edit own review
DELETE /reviews/:id                     → Delete own review
GET    /admin/reviews                   → List all reviews (admin, filter by status)
PATCH  /admin/reviews/:id/approve       → Approve review
PATCH  /admin/reviews/:id/reject        → Reject review
```

Rules:
- Max 1 review per (user, product) pair — unique constraint
- Rating: integer 1–5 (Zod: z.number().int().min(1).max(5))
- Reviews are PENDING until admin approves — only APPROVED reviews shown publicly
- Average rating + review count stored/updated on Product table (trigger via service, not DB trigger)
- Image uploads for reviews: max 3 Cloudinary images

#### C. Coupons Module — `/modules/coupons/`

```
POST   /admin/coupons                   → Create coupon (admin)
GET    /admin/coupons                   → List all coupons (admin)
PATCH  /admin/coupons/:id               → Update coupon (admin)
DELETE /admin/coupons/:id               → Deactivate coupon (soft delete, admin)
POST   /coupons/validate                → Validate a coupon code (auth required)
POST   /cart/apply-coupon               → Apply coupon to cart session
DELETE /cart/remove-coupon              → Remove coupon from cart
```

Coupon types (store as enum in DB):
- `PERCENTAGE` — e.g. 10% off
- `FLAT` — e.g. ₹100 off
- `FREE_SHIPPING` — waive shipping charge

Coupon model fields:
```
code (unique, uppercase)
type (PERCENTAGE | FLAT | FREE_SHIPPING)
value (amount or percentage)
minOrderValue (paise — minimum cart total to apply)
maxDiscountAmount (paise — cap for PERCENTAGE type)
usageLimit (total uses allowed, null = unlimited)
usageCount (current uses)
perUserLimit (uses per user, null = unlimited)
validFrom (datetime)
validUntil (datetime)
isActive (boolean)
applicableCategories (optional — restrict to category IDs)
```

Rules:
- Validate: active, within date range, not exceeded usageLimit, minOrderValue met
- Apply discount AFTER GST calculation — discount reduces total, not taxable amount
- Atomically increment usageCount on order placement (Prisma transaction)
- Never apply expired coupon even if code is valid

#### D. Wishlist Module — `/modules/wishlist/`

```
GET    /wishlist                  → Get my wishlist (auth)
POST   /wishlist                  → Add product to wishlist (auth)
DELETE /wishlist/:productId       → Remove from wishlist (auth)
POST   /wishlist/move-to-cart     → Move item to cart (auth)
```

Rules:
- One wishlist per user; toggle behavior (add if not present, remove if present)
- Include product availability status in wishlist response (in stock / out of stock)
- Max 100 items per wishlist

#### E. Email Service — `/services/email.service.ts`

```typescript
// Transactional emails to implement:
sendWelcomeEmail(to, name)
sendVerificationEmail(to, name, otp)
sendPasswordResetEmail(to, name, resetLink)
sendOrderConfirmationEmail(to, name, order)
sendOrderShippedEmail(to, name, order, trackingInfo)
sendOrderDeliveredEmail(to, name, order)
sendOrderCancelledEmail(to, name, order, reason)
sendLowStockAlertEmail(to, productName, variantSku, currentStock)
```

Implementation:
- Use `nodemailer` with SMTP transport
- Config loaded from env: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`
- HTML templates: inline string templates (no template engine dependency — keep it simple)
- All emails are fire-and-forget (do NOT await in request handlers — use `void emailService.send(...)`)
- Log email send success/failure to Winston (never throw uncaught errors from email)
- In dev mode: log email content to console if `EMAIL_LOG_ONLY=true`, don't actually send

#### F. Product Bulk Import — `/modules/import/`

```
POST   /admin/import/products      → Upload XLSX or CSV, parse, validate, upsert products (admin)
GET    /admin/import/jobs          → List recent import jobs and their status
GET    /admin/import/jobs/:id      → Get job result (success count, error rows, error details)
GET    /admin/import/template      → Download the XLSX template file
```

**XLSX/CSV column specification (exact column names, case-insensitive):**

| Column | Required | Type | Notes |
|--------|----------|------|-------|
| name | YES | string | Product name |
| sku | YES | string | Unique SKU — used for upsert |
| category | YES | string | Category name (must exist) |
| subcategory | NO | string | Subcategory name |
| description | NO | string | Long description |
| gender | YES | string | MALE / FEMALE / UNISEX / KIDS |
| price | YES | number | In Rupees (converted to paise on import) |
| compareAtPrice | NO | number | Original price for "X% off" display |
| stock | YES | number | Integer stock quantity |
| size | YES | string | S / M / L / XL / XXL / FREE_SIZE |
| color | YES | string | Color name |
| colorHex | NO | string | #RRGGBB hex code |
| material | NO | string | Fabric/material |
| imageUrl1 | YES | string | Primary image URL |
| imageUrl2–5 | NO | string | Additional images |
| tags | NO | string | Comma-separated tags |
| isFeatured | NO | boolean | TRUE/FALSE |
| gstCategory | YES | string | FIVE / TWELVE (5% or 12% GST rate) |

**Import logic:**
1. Parse file with `xlsx` (SheetJS) for both .xlsx and .csv
2. Validate every row with Zod — collect ALL row errors before rejecting
3. If a SKU already exists → UPDATE (upsert); if new → INSERT
4. Images: store URLs as-is (admin is responsible for valid URLs; Cloudinary upload is separate)
5. Run entire import in a Prisma transaction — all rows succeed or all fail
6. Return: `{ imported: N, updated: N, failed: N, errors: [{row, sku, reason}] }`
7. Max file size: 10MB; max rows: 5000 per import
8. Store import job record in DB with status + result JSON

---

## 4. COMPLETE PRISMA SCHEMA

Build or update `prisma/schema.prisma` to include ALL of the following models. Use MySQL-compatible types.

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

// ─── ENUMS ──────────────────────────────────────────────
enum Role { ADMIN CUSTOMER }
enum Gender { MALE FEMALE UNISEX KIDS }
enum OrderStatus { PENDING CONFIRMED PROCESSING SHIPPED DELIVERED CANCELLED REFUNDED }
enum PaymentStatus { PENDING SUCCESS FAILED REFUNDED }
enum PaymentProvider { RAZORPAY PHONEPE PAYTM PAYPAL }
enum CouponType { PERCENTAGE FLAT FREE_SHIPPING }
enum GstRate { FIVE TWELVE }
enum ReviewStatus { PENDING APPROVED REJECTED }
enum ImportStatus { PROCESSING SUCCESS PARTIAL_FAILURE FAILURE }
enum AddressType { HOME OFFICE OTHER }

// ─── USER ───────────────────────────────────────────────
model User {
  id                String    @id @default(uuid())
  email             String    @unique
  password          String
  name              String
  phone             String?
  role              Role      @default(CUSTOMER)
  isEmailVerified   Boolean   @default(false)
  emailVerifyOtp    String?
  emailVerifyExpiry DateTime?
  resetPasswordOtp  String?
  resetPasswordExpiry DateTime?
  failedLoginAttempts Int     @default(0)
  lockedUntil       DateTime?
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt

  addresses         Address[]
  refreshTokens     RefreshToken[]
  orders            Order[]
  cart              Cart?
  wishlist          Wishlist?
  reviews           Review[]
  couponUsages      CouponUsage[]

  @@index([email])
  @@map("users")
}

model Address {
  id         String      @id @default(uuid())
  userId     String
  label      String
  type       AddressType @default(HOME)
  fullName   String
  phone      String
  line1      String
  line2      String?
  city       String
  state      String
  pincode    String
  isDefault  Boolean     @default(false)
  createdAt  DateTime    @default(now())
  updatedAt  DateTime    @updatedAt

  user       User        @relation(fields: [userId], references: [id], onDelete: Cascade)
  orders     Order[]

  @@index([userId])
  @@map("addresses")
}

model RefreshToken {
  id        String   @id @default(uuid())
  userId    String
  tokenHash String   @unique
  family    String
  used      Boolean  @default(false)
  expiresAt DateTime
  createdAt DateTime @default(now())

  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([family])
  @@map("refresh_tokens")
}

// ─── CATEGORY ───────────────────────────────────────────
model Category {
  id          String     @id @default(uuid())
  name        String
  slug        String     @unique
  description String?    @db.Text
  imageUrl    String?
  parentId    String?
  level       Int        @default(1)
  sortOrder   Int        @default(0)
  isActive    Boolean    @default(true)
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt

  parent      Category?  @relation("CategoryTree", fields: [parentId], references: [id])
  children    Category[] @relation("CategoryTree")
  products    Product[]
  coupons     CouponCategory[]

  @@index([parentId])
  @@map("categories")
}

// ─── PRODUCT ────────────────────────────────────────────
model Product {
  id              String    @id @default(uuid())
  name            String
  slug            String    @unique
  description     String?   @db.LongText
  categoryId      String
  gender          Gender    @default(UNISEX)
  material        String?
  tags            String?   @db.Text  // comma-separated
  isFeatured      Boolean   @default(false)
  isActive        Boolean   @default(true)
  averageRating   Float     @default(0)
  reviewCount     Int       @default(0)
  gstRate         GstRate   @default(TWELVE)
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  deletedAt       DateTime?

  category        Category  @relation(fields: [categoryId], references: [id])
  variants        Variant[]
  images          ProductImage[]
  reviews         Review[]
  wishlistItems   WishlistItem[]
  cartItems       CartItem[]
  orderItems      OrderItem[]
  importSource    ImportJobItem[]

  @@index([categoryId])
  @@index([isFeatured])
  @@index([isActive])
  @@fulltext([name, description, tags])
  @@map("products")
}

model ProductImage {
  id         String   @id @default(uuid())
  productId  String
  url        String
  publicId   String?  // Cloudinary public_id for deletion
  altText    String?
  sortOrder  Int      @default(0)
  createdAt  DateTime @default(now())

  product    Product  @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@index([productId])
  @@map("product_images")
}

// ─── VARIANT (SKU) ──────────────────────────────────────
model Variant {
  id             String   @id @default(uuid())
  productId      String
  sku            String   @unique
  size           String
  color          String
  colorHex       String?
  priceInPaise   Int      // price × 100
  comparePaise   Int?     // original price × 100
  stock          Int      @default(0)
  reservedStock  Int      @default(0)
  isActive       Boolean  @default(true)
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  product        Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  cartItems      CartItem[]
  orderItems     OrderItem[]

  @@index([productId])
  @@index([sku])
  @@map("variants")
}

// ─── CART ───────────────────────────────────────────────
model Cart {
  id        String     @id @default(uuid())
  userId    String     @unique
  couponId  String?
  createdAt DateTime   @default(now())
  updatedAt DateTime   @updatedAt

  user      User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  coupon    Coupon?    @relation(fields: [couponId], references: [id])
  items     CartItem[]

  @@map("carts")
}

model CartItem {
  id        String   @id @default(uuid())
  cartId    String
  productId String
  variantId String
  quantity  Int
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  cart      Cart     @relation(fields: [cartId], references: [id], onDelete: Cascade)
  product   Product  @relation(fields: [productId], references: [id])
  variant   Variant  @relation(fields: [variantId], references: [id])

  @@unique([cartId, variantId])
  @@index([cartId])
  @@map("cart_items")
}

// ─── WISHLIST ────────────────────────────────────────────
model Wishlist {
  id        String         @id @default(uuid())
  userId    String         @unique
  createdAt DateTime       @default(now())
  updatedAt DateTime       @updatedAt

  user      User           @relation(fields: [userId], references: [id], onDelete: Cascade)
  items     WishlistItem[]

  @@map("wishlists")
}

model WishlistItem {
  id         String   @id @default(uuid())
  wishlistId String
  productId  String
  createdAt  DateTime @default(now())

  wishlist   Wishlist @relation(fields: [wishlistId], references: [id], onDelete: Cascade)
  product    Product  @relation(fields: [productId], references: [id])

  @@unique([wishlistId, productId])
  @@index([wishlistId])
  @@map("wishlist_items")
}

// ─── ORDER ───────────────────────────────────────────────
model Order {
  id                   String        @id @default(uuid())
  userId               String
  addressId            String
  couponId             String?
  status               OrderStatus   @default(PENDING)
  paymentStatus        PaymentStatus @default(PENDING)
  paymentProvider      PaymentProvider?
  razorpayOrderId      String?       @unique
  razorpayPaymentId    String?
  razorpaySignature    String?
  subtotalInPaise      Int
  discountInPaise      Int           @default(0)
  shippingInPaise      Int           @default(0)
  gstInPaise           Int
  totalInPaise         Int
  cancelReason         String?
  trackingNumber       String?
  trackingProvider     String?
  estimatedDelivery    DateTime?
  deliveredAt          DateTime?
  cancelledAt          DateTime?
  createdAt            DateTime      @default(now())
  updatedAt            DateTime      @updatedAt

  user                 User          @relation(fields: [userId], references: [id])
  address              Address       @relation(fields: [addressId], references: [id])
  coupon               Coupon?       @relation(fields: [couponId], references: [id])
  items                OrderItem[]
  statusHistory        OrderStatusHistory[]

  @@index([userId])
  @@index([status])
  @@index([paymentStatus])
  @@map("orders")
}

model OrderItem {
  id             String  @id @default(uuid())
  orderId        String
  productId      String
  variantId      String
  productName    String  // snapshot at time of order
  variantSku     String  // snapshot
  size           String  // snapshot
  color          String  // snapshot
  priceInPaise   Int     // snapshot
  gstRate        GstRate // snapshot
  gstInPaise     Int     // computed GST for this item
  quantity       Int
  createdAt      DateTime @default(now())

  order    Order   @relation(fields: [orderId], references: [id], onDelete: Cascade)
  product  Product @relation(fields: [productId], references: [id])
  variant  Variant @relation(fields: [variantId], references: [id])
  review   Review?

  @@index([orderId])
  @@map("order_items")
}

model OrderStatusHistory {
  id        String      @id @default(uuid())
  orderId   String
  status    OrderStatus
  note      String?
  createdAt DateTime    @default(now())

  order     Order       @relation(fields: [orderId], references: [id], onDelete: Cascade)

  @@index([orderId])
  @@map("order_status_history")
}

// ─── REVIEW ──────────────────────────────────────────────
model Review {
  id          String       @id @default(uuid())
  userId      String
  productId   String
  orderItemId String       @unique
  rating      Int          // 1–5
  title       String?
  body        String?      @db.Text
  images      String?      @db.Text  // JSON array of image URLs
  status      ReviewStatus @default(PENDING)
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt

  user        User         @relation(fields: [userId], references: [id])
  product     Product      @relation(fields: [productId], references: [id])
  orderItem   OrderItem    @relation(fields: [orderItemId], references: [id])

  @@unique([userId, productId])
  @@index([productId])
  @@index([status])
  @@map("reviews")
}

// ─── COUPON ──────────────────────────────────────────────
model Coupon {
  id                  String    @id @default(uuid())
  code                String    @unique
  type                CouponType
  value               Int       // percentage (0-100) or paise amount
  minOrderValuePaise  Int       @default(0)
  maxDiscountPaise    Int?
  usageLimit          Int?
  usageCount          Int       @default(0)
  perUserLimit        Int?
  validFrom           DateTime
  validUntil          DateTime
  isActive            Boolean   @default(true)
  createdAt           DateTime  @default(now())
  updatedAt           DateTime  @updatedAt

  carts               Cart[]
  orders              Order[]
  usages              CouponUsage[]
  categories          CouponCategory[]

  @@index([code])
  @@map("coupons")
}

model CouponUsage {
  id        String   @id @default(uuid())
  couponId  String
  userId    String
  orderId   String?
  createdAt DateTime @default(now())

  coupon    Coupon   @relation(fields: [couponId], references: [id])
  user      User     @relation(fields: [userId], references: [id])

  @@index([couponId, userId])
  @@map("coupon_usages")
}

model CouponCategory {
  couponId   String
  categoryId String

  coupon     Coupon   @relation(fields: [couponId], references: [id])
  category   Category @relation(fields: [categoryId], references: [id])

  @@id([couponId, categoryId])
  @@map("coupon_categories")
}

// ─── IMPORT JOB ───────────────────────────────────────────
model ImportJob {
  id            String       @id @default(uuid())
  adminId       String
  filename      String
  totalRows     Int
  importedCount Int          @default(0)
  updatedCount  Int          @default(0)
  failedCount   Int          @default(0)
  status        ImportStatus @default(PROCESSING)
  errorDetails  String?      @db.LongText  // JSON array
  createdAt     DateTime     @default(now())
  updatedAt     DateTime     @updatedAt

  items         ImportJobItem[]

  @@index([adminId])
  @@map("import_jobs")
}

model ImportJobItem {
  id          String   @id @default(uuid())
  importJobId String
  productId   String?
  rowNumber   Int
  sku         String
  action      String   // CREATED | UPDATED | FAILED
  errorMsg    String?
  createdAt   DateTime @default(now())

  importJob   ImportJob @relation(fields: [importJobId], references: [id], onDelete: Cascade)
  product     Product?  @relation(fields: [productId], references: [id])

  @@index([importJobId])
  @@map("import_job_items")
}
```

After writing schema, run:
```bash
npx prisma format
npx prisma validate
npx prisma migrate dev --name init
```

Also create `prisma/migrations/fulltext_index.sql`:
```sql
ALTER TABLE products ADD FULLTEXT INDEX products_fulltext_idx (name, description, tags);
```

---

## 5. COMPLETE API ROUTES REFERENCE

### Auth — `/api/v1/auth`
```
POST /register                    Public
POST /login                       Public
POST /refresh                     Public (refresh token in cookie)
POST /logout                      Auth
POST /forgot-password             Public
POST /reset-password              Public
POST /verify-email                Public
POST /resend-verification         Auth
```

### Users — `/api/v1/users`
```
GET    /me                        Auth (CUSTOMER)
PATCH  /me                        Auth (CUSTOMER)
DELETE /me                        Auth (CUSTOMER) — soft delete
GET    /me/export                 Auth (CUSTOMER) — JSON export

GET    /me/addresses              Auth
POST   /me/addresses              Auth
PATCH  /me/addresses/:id          Auth (owner)
DELETE /me/addresses/:id          Auth (owner)
PATCH  /me/addresses/:id/default  Auth (owner)
```

### Products — `/api/v1/products`
```
GET    /                          Public — list with filters + pagination
GET    /search?q=                 Public — FULLTEXT search
GET    /featured                  Public
GET    /:slug                     Public
GET    /:id/variants              Public

POST   /                          Admin
PATCH  /:id                       Admin
DELETE /:id                       Admin (soft delete)
PATCH  /:id/toggle-featured       Admin
```

### Categories — `/api/v1/categories`
```
GET    /                          Public — full tree
GET    /:slug                     Public
GET    /:slug/products            Public

POST   /                          Admin
PATCH  /:id                       Admin
DELETE /:id                       Admin
```

### Variants — `/api/v1/variants`
```
POST   /                          Admin
PATCH  /:id                       Admin
DELETE /:id                       Admin
PATCH  /:id/stock                 Admin — manual stock adjustment
```

### Cart — `/api/v1/cart`
```
GET    /                          Auth
POST   /items                     Auth
PATCH  /items/:variantId          Auth
DELETE /items/:variantId          Auth
DELETE /                          Auth — clear cart
POST   /apply-coupon              Auth
DELETE /remove-coupon             Auth
```

### Wishlist — `/api/v1/wishlist`
```
GET    /                          Auth
POST   /                          Auth
DELETE /:productId                Auth
POST   /move-to-cart              Auth
```

### Orders — `/api/v1/orders`
```
POST   /                          Auth — place order
GET    /                          Auth — my orders (paginated)
GET    /:id                       Auth (owner)
POST   /:id/cancel                Auth (owner) — PENDING/CONFIRMED only
```

### Payment — `/api/v1/payment`
```
POST   /create-order              Auth
POST   /verify                    Auth
POST   /webhook                   Public — raw body, Razorpay only
GET    /orders/:orderId/status    Auth (owner)
```

### Reviews — `/api/v1`
```
GET    /products/:productId/reviews    Public
POST   /products/:productId/reviews   Auth
PATCH  /reviews/:id                   Auth (owner)
DELETE /reviews/:id                   Auth (owner)
```

### Coupons — `/api/v1`
```
POST   /coupons/validate          Auth
```

### Media — `/api/v1/media`
```
POST   /upload                    Auth — single file
POST   /upload/bulk               Auth — up to 5 files
DELETE /:publicId                 Auth — delete from Cloudinary
```

### Admin — `/api/v1/admin`
```
GET    /orders                    Admin
GET    /orders/:id                Admin
PATCH  /orders/:id/status         Admin
GET    /products/low-stock        Admin
GET    /dashboard/stats           Admin
GET    /users                     Admin
PATCH  /users/:id/role            Admin
GET    /reviews                   Admin
PATCH  /reviews/:id/approve       Admin
PATCH  /reviews/:id/reject        Admin
GET    /coupons                   Admin
POST   /coupons                   Admin
PATCH  /coupons/:id               Admin
DELETE /coupons/:id               Admin (soft delete)
POST   /import/products           Admin — XLSX/CSV upload
GET    /import/jobs               Admin
GET    /import/jobs/:id           Admin
GET    /import/template           Admin — download template
```

### System — `/api/v1`
```
GET    /health                    Public — liveness (always 200 if process running)
GET    /ready                     Public — readiness (checks DB connection)
```

---

## 6. COMPLETE ENVIRONMENT VARIABLES

Create both `.env` (gitignored) and `.env.example` (committed) with these keys:

```env
# Server
NODE_ENV=development
PORT=5000
API_VERSION=v1

# Database
DATABASE_URL=mysql://root:password@localhost:3306/quickxkart

# JWT
JWT_ACCESS_SECRET=<min 32 char random string>
JWT_REFRESH_SECRET=<min 32 char random string>
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Bcrypt
BCRYPT_ROUNDS=12

# CORS
CORS_ORIGIN=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_AUTH_MAX=10

# Cloudinary
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Razorpay
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=

# Email (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
EMAIL_FROM="QuickXKart <noreply@quickxkart.com>"
EMAIL_LOG_ONLY=true

# Sentry
SENTRY_DSN=

# Seed
ADMIN_EMAIL=admin@quickxkart.com
ADMIN_PASSWORD=Admin@123456
ADMIN_NAME=Super Admin

# Upload limits
MAX_IMPORT_ROWS=5000
MAX_FILE_SIZE_MB=10
LOW_STOCK_THRESHOLD=10
```

Parse ALL of these through Zod in `config/env.ts`. Crash on startup if any required variable is missing.

---

## 7. SECURITY CHECKLIST — VERIFY EVERY ITEM

- [ ] JWT: explicit `algorithms: ['HS256']` in `verify()` — prevents algorithm confusion
- [ ] JWT: access token 15m, refresh token 7d, refresh stored as bcrypt hash in DB
- [ ] JWT: rotation on every refresh + breach detection (reuse = revoke whole family)
- [ ] bcrypt: cost factor 12 (not 10, not bcryptjs — use native bcrypt)
- [ ] `crypto.timingSafeEqual` for all token comparisons
- [ ] IDOR: all user queries filtered by `userId`; `assertOwnership` returns 404, NEVER 403
- [ ] Account lockout: 5 failed logins → lock 15 minutes; reset on success
- [ ] Generic auth errors: never reveal "email not found" vs "wrong password"
- [ ] Helmet: enabled with CSP configured for API (no inline scripts needed)
- [ ] CORS: explicit `origin` array — never `*`; `credentials: true`
- [ ] Rate limiting: 100/min global, 10/min on all `/auth` routes, health routes EXCLUDED
- [ ] Body size: `express.json({ limit: '10kb' })` — except `/payment/webhook` which uses `express.raw()`
- [ ] Razorpay webhook: verify `X-Razorpay-Signature` BEFORE processing any webhook event
- [ ] Razorpay payment: always fetch order amount from DB, never trust client-sent amount
- [ ] Sentry: `beforeSend` scrubs `authorization`, `cookie`, `password`, `token` fields
- [ ] Winston: no secrets, tokens, or full PII in any log line
- [ ] `.gitignore`: `.env*`, `node_modules/`, `dist/`, `*.log` — NEVER committed
- [ ] Only `.env.example` committed to git
- [ ] `GET /health` and `GET /ready` are rate-limit EXCLUDED
- [ ] Input: Zod on every route (body, query params, path params)
- [ ] Soft-delete pattern: `deletedAt` field, never hard-delete user data or orders
- [ ] File upload: validate MIME type + extension on import endpoint (only .xlsx, .csv)
- [ ] SQL injection: Prisma parameterized queries only — never raw string interpolation in `$queryRaw`

---

## 8. GST CALCULATION RULES (India)

These are legally mandated Indian GST rules — implement exactly:

```typescript
// GST on clothing in India (as of current rules):
// Items with MRP ≤ ₹1000 (100000 paise) → 5% GST
// Items with MRP > ₹1000 (100000 paise) → 12% GST

// BUT: The gstRate is set per product (FIVE or TWELVE) because
// the admin/importer sets it based on actual product classification.
// Do NOT auto-calculate based on price alone — use the product's gstRate field.

// GST calculation per item:
// GST is INCLUSIVE in the displayed price (price includes GST)
// GST amount = price - (price / (1 + rate))
// e.g. for 12% GST: GST = price - (price / 1.12)

// Cart total GST = sum of GST per (item × quantity)
// Apply coupon discount AFTER calculating GST
// Shipping charge: GST-exempt for small sellers; default 0 for now

type GstBreakdown = {
  subtotalInPaise: number;      // sum of all (variant.priceInPaise × qty)
  gstInPaise: number;           // total GST component
  taxableInPaise: number;       // subtotal - gstInPaise
  discountInPaise: number;      // coupon discount if applied
  shippingInPaise: number;      // shipping (0 by default)
  totalInPaise: number;         // subtotalInPaise - discountInPaise + shippingInPaise
  items: Array<{
    variantId: string;
    priceInPaise: number;
    gstRate: '5%' | '12%';
    gstInPaise: number;
    quantity: number;
  }>;
};
```

---

## 9. ORDER STATE MACHINE

```
PENDING     → CONFIRMED (on successful payment verification)
CONFIRMED   → PROCESSING (admin action)
PROCESSING  → SHIPPED (admin provides tracking number)
SHIPPED     → DELIVERED (admin marks delivered)
DELIVERED   → REFUNDED (admin initiates refund, optional)

PENDING     → CANCELLED (customer or admin, if not yet CONFIRMED)
CONFIRMED   → CANCELLED (admin only)

// Invalid transitions must throw AppError(400)
// Every status change: write to OrderStatusHistory
// Every status change: send email notification to customer
```

---

## 10. RESPONSE FORMAT STANDARD

All API responses must follow this exact envelope:

```typescript
// Success:
{
  "success": true,
  "message": "Order placed successfully",
  "data": { ... },
  "meta": {              // only on paginated responses
    "page": 1,
    "limit": 20,
    "total": 450,
    "totalPages": 23
  }
}

// Error:
{
  "success": false,
  "message": "Validation failed",
  "errors": [            // only on 400 validation errors
    { "field": "email", "message": "Invalid email address" }
  ]
}
```

HTTP status codes:
- 200: success (GET, PATCH, DELETE)
- 201: resource created (POST)
- 400: validation error or bad request
- 401: unauthenticated
- 403: authenticated but unauthorized (wrong role)
- 404: not found (or IDOR — always 404, never 403)
- 409: conflict (duplicate, e.g. email exists)
- 422: unprocessable entity
- 429: rate limit exceeded
- 500: internal server error

---

## 11. FOLDER STRUCTURE TARGET

Every module must follow this exact pattern:

```
modules/
└── orders/
    ├── order.routes.ts      ← Route definitions only (no logic)
    ├── order.controller.ts  ← Parse request, call service, send response
    ├── order.service.ts     ← All business logic + DB queries
    ├── order.schema.ts      ← Zod schemas for this module
    └── order.types.ts       ← TypeScript types/interfaces (if needed)
```

Rules:
- Controllers: never contain business logic or DB queries
- Services: never import `Request`/`Response` from express
- Routes: only `router.METHOD(path, [...middlewares], controller.method)`
- Every service method has JSDoc comment explaining what it does
- No `any` types — `unknown` and proper narrowing where needed
- `AppError` class for all intentional errors (extends `Error` with `statusCode`)

---

## 12. SCRIPTS IN package.json

```json
{
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "db:migrate": "prisma migrate dev",
    "db:generate": "prisma generate",
    "db:seed": "tsx prisma/seed.ts",
    "db:reset": "prisma migrate reset",
    "db:studio": "prisma studio",
    "typecheck": "tsc --noEmit",
    "lint": "eslint src --ext .ts",
    "audit": "npm audit --production"
  }
}
```

---

## 13. SEED SCRIPT — `prisma/seed.ts`

Seed the following (idempotent — safe to run multiple times):

1. **Admin user**: from `ADMIN_EMAIL` + `ADMIN_PASSWORD` + `ADMIN_NAME` env vars, role = ADMIN, isEmailVerified = true
2. **Root categories**: Men, Women, Kids, Accessories
3. **Subcategories**: under Men → Shirts, T-Shirts, Trousers, Jeans; under Women → Tops, Dresses, Kurtis, Sarees; under Kids → Boys, Girls
4. **Sample products**: 5 sample products (1 per category) with variants — enough to test cart, orders, reviews

---

## 14. HEALTH ENDPOINTS

```typescript
// GET /api/v1/health — liveness probe
// Always returns 200 immediately (just proves the process is alive)
{ "status": "ok", "timestamp": "ISO-string", "uptime": 12345 }

// GET /api/v1/ready — readiness probe
// Returns 200 only if DB connection is alive
// Returns 503 if DB is unreachable
{ "status": "ready" | "not_ready", "database": "connected" | "disconnected" }
```

These endpoints:
- Are NOT behind `requireAuth`
- Are EXCLUDED from rate limiting
- Are NOT logged by Morgan/request logger (avoid log spam from health checks)

---

## 15. VERIFICATION STEPS — RUN THESE BEFORE CALLING DONE

After building everything:

```bash
# 1. TypeScript — zero errors required
npx tsc --noEmit

# 2. Prisma — schema valid and client generated
npx prisma validate
npx prisma generate

# 3. Security audit — fix all high/critical
npm audit --production

# 4. Database migration
npx prisma migrate dev --name init

# 5. Seed
npm run db:seed

# 6. Start dev server
npm run dev

# 7. Test these endpoints manually or via Postman:
curl http://localhost:5000/api/v1/health
curl http://localhost:5000/api/v1/ready

# 8. Auth flow test:
# POST /api/v1/auth/register  → get access token
# POST /api/v1/auth/login     → get access token + refresh cookie
# POST /api/v1/auth/refresh   → get new access token
# POST /api/v1/auth/logout    → revoke token

# 9. Product import test:
# Download template from GET /api/v1/admin/import/template
# Fill 5 rows and upload via POST /api/v1/admin/import/products

# 10. Full checkout flow test:
# Add to cart → apply coupon → place order → verify payment → check stock deducted
```

---

## 16. VPS DEPLOYMENT NOTES (for later, include in README.md)

Document these in `README.md` for when we move to production VPS:

- MySQL: create dedicated user `quickxkart_user` with limited privileges (SELECT, INSERT, UPDATE, DELETE — no DROP)
- Node: run with PM2 (`pm2 start dist/server.js --name quickxkart-api`)
- Nginx: reverse proxy to port 5000, SSL via Let's Encrypt (Certbot)
- Firewall: only ports 22 (SSH), 80, 443 open — MySQL port 3306 NOT exposed
- Env: set environment variables via `pm2 ecosystem.config.js` or system environment — never in git
- Logs: PM2 log rotation + Winston file transport (`logs/error.log`, `logs/combined.log`)
- CORS: update `CORS_ORIGIN` to production Vercel domain (e.g. `https://quickxkart.vercel.app`)
- Cookie: set `secure: true` and `sameSite: 'none'` for cross-origin Vercel ↔ VPS
- Rate limits: review thresholds for production traffic
- Sentry: set real `SENTRY_DSN` from sentry.io project

---

## 17. POSTMAN COLLECTION STRUCTURE

Create a complete Postman collection `QuickXKart.postman_collection.json` with:

Folders (one per module): Auth, Users, Products, Categories, Variants, Cart, Wishlist, Orders, Payment, Reviews, Coupons, Media, Admin, Import, System

Environment variables: `BASE_URL`, `ACCESS_TOKEN`, `REFRESH_TOKEN`, `ADMIN_TOKEN`

Auto-capture tokens: In "Tests" tab of login request:
```javascript
const json = pm.response.json();
pm.environment.set("ACCESS_TOKEN", json.data.accessToken);
```

Every protected request: `Authorization: Bearer {{ACCESS_TOKEN}}`

---

## 18. WHAT SUCCESS LOOKS LIKE

The build is complete when:

- [ ] `npx tsc --noEmit` → **zero errors**
- [ ] `npx prisma validate` → **schema valid**
- [ ] `npm audit --production` → **zero high/critical**
- [ ] `npm run db:seed` → **admin + categories created**
- [ ] `npm run dev` → **server starts on port 5000**
- [ ] `GET /api/v1/health` → **200 OK**
- [ ] `GET /api/v1/ready` → **200 ready**
- [ ] Full auth flow works (register → login → refresh → logout)
- [ ] Product import: XLSX with 5 rows → all imported
- [ ] Cart + coupon + GST breakdown accurate
- [ ] Order placement → stock deducted → Razorpay order created
- [ ] Email sent on order confirmation (or logged if `EMAIL_LOG_ONLY=true`)
- [ ] All 12+ modules have routes, controllers, services, schemas
- [ ] Postman collection covers every endpoint
- [ ] `README.md` has setup, migration, seed, and VPS deployment steps

---

*End of prompt. Give this entire document as context to Claude Opus 4 and ask it to build and verify each section in order.*
