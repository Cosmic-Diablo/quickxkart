# QuickXKart — Frontend ↔ Backend Integration + Product Seeding Prompt

> **For:** Gemini 2.5 Pro (High)
> **Mode:** Production-grade execution. Zero shortcuts. Every file output must be complete — no `...` truncations, no "add your logic here" stubs.

---

## CSV FILE RECOMMENDATION

**Use the smaller 41MB file (~80 products), NOT the 278MB file.**

- 278MB / thousands of SKUs will hit MySQL timeout limits, exhaust Node memory during import, and create thousands of unmapped Cloudinary image records you don't have yet
- 80 products is enough to test every frontend feature (filters, search, variants, featured, categories, carousel)
- You can bulk-import more later once the pipeline is proven
- Debugging a failed import on 80 rows takes minutes; on 10,000+ rows it's a nightmare

**File to use:** `Product (product.template) (7).csv` (~41MB, ~80 products) from your Downloads folder.

---

## YOUR ROLE & MINDSET

You are a senior full-stack engineer integrating a production React/Vite/TypeScript frontend with an already-running Express 5/TypeScript/Prisma/MySQL backend for an Indian fashion e-commerce platform called QuickXKart. The backend is in the `backend/` folder and is already connected to the database. The frontend is already built. Your job is **integration and data seeding only** — do NOT refactor or redesign either codebase.

---

## PART 1 — SYSTEM CONTEXT (Read before touching any file)

### Backend facts (already running):

- Entry: `backend/src/server.ts`
- Port: `5000` (default) or as set in `backend/.env` → `PORT`
- Base URL: `http://localhost:5000/api/v1` for local dev
- Auth: JWT access token (15min, returned in JSON body) + HttpOnly refresh cookie (7d)
- CORS: Currently configured in `backend/src/app.ts` — you WILL need to update the allowed origins list
- All prices stored in **paise** (integers). ₹499 = `49900`
- GST is calculated server-side only
- Soft delete on Products (filter `isDeleted: false` everywhere)

### Frontend facts (already built):

- Framework: React + Vite + TypeScript (strict)
- API client: `src/api/client.ts` — Axios instance
- Base URL read from: `VITE_API_BASE_URL` env variable (Zod-validated in `src/env.ts`)
- Auth tokens stored in Zustand memory only (never localStorage)
- Refresh token sent automatically via HttpOnly cookie (`credentials: 'include'` on Axios)
- State: Zustand stores at `src/store/authStore.ts`, `src/store/cartStore.ts`, `src/store/uiStore.ts`
- Query hooks: TanStack Query at `src/hooks/`
- Images: Cloudinary with transformation `f_auto,q_auto,w_400` — fallback placeholder if `cloudinaryId` is null/undefined

### CSV product file:

- Location: Downloads folder
- Filename: `Product (product.template) (7).csv`
- Size: ~41MB, ~80 products
- This is a WooCommerce/Shopify-style product template export — you must inspect the actual column headers before writing any import script

---

## PART 2 — MANDATORY FIRST STEPS (Do these before anything else)

### Step A — Inspect the CSV

Before writing any import script, output the first 3 rows of the CSV including all headers. Map every CSV column to the corresponding Prisma schema field. If a column has no mapping, state `"UNMAPPED — will skip"`. If a required Prisma field has no CSV column, state `"MISSING — will use default: [value]"`.

Required Prisma fields for a valid Product + Variant:

- **Product:** `name` (String), `slug` (String, auto-generate from name), `description` (String), `basePrice` (Int, paise), `categoryId` (Int), `isFeatured` (Boolean, default false), `isDeleted` (Boolean, default false)
- **Variant:** `productId`, `size` (String), `color` (String), `stock` (Int), `priceOverride` (Int?, paise), `sku` (String, auto-generate), `status` (VariantStatus, default ACTIVE)
- **ProductImage:** `productId`, `cloudinaryId` (String, use placeholder if missing), `url` (String), `isPrimary` (Boolean)

### Step B — Inspect backend CORS config

Read `backend/src/app.ts` and find the `cors()` configuration. Show me the current `origin` value. Then show me exactly what line(s) need changing.

### Step C — Inspect frontend env config

Read `src/env.ts` (Zod schema) and `src/api/client.ts` (Axios instance). Show me:

1. The exact env variable name expected for the API base URL
2. Whether `withCredentials: true` is already set on the Axios instance
3. Whether the refresh interceptor is already wired

**Only after completing A, B, C — proceed to Part 3.**

---

## PART 3 — INTEGRATION TASKS (Execute in this exact order)

### TASK 1 | Environment Variables

**Backend — `backend/.env`** (append if file exists, create from `.env.example` if not):

Add or verify these values exist:

```
PORT=5000
DATABASE_URL=<already set — do not touch>
JWT_ACCESS_SECRET=<already set — do not touch>
JWT_REFRESH_SECRET=<already set — do not touch>
CORS_ORIGIN=http://localhost:5173
NODE_ENV=development
```

**Frontend — `.env.local`** (create at project root, never commit):

```
VITE_API_BASE_URL=http://localhost:5000/api/v1
VITE_RAZORPAY_KEY_ID=<test key — user will fill>
VITE_CLOUDINARY_CLOUD_NAME=<user will fill>
VITE_ENABLE_3D=true
VITE_ENABLE_MOCK=false
```

**Frontend — `.env.example`** (committed, no real values):

```
VITE_API_BASE_URL=http://localhost:5000/api/v1
VITE_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_ENABLE_3D=true
VITE_ENABLE_MOCK=false
```

**Acceptance criteria:** Both servers start without env errors.

---

### TASK 2 | Backend CORS Fix

**File: `backend/src/app.ts`**

Update the `cors()` configuration to:

```typescript
const allowedOrigins = [
  env.CORS_ORIGIN,                          // http://localhost:5173 in dev
  'https://quickxkart.vercel.app',           // production Vercel URL
  'https://www.quickxkart.com',              // production custom domain (if any)
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, Postman)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error(`CORS blocked: ${origin}`));
  },
  credentials: true,               // Required for HttpOnly cookie
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['X-Total-Count'],
}));
```

Also ensure `CORS_ORIGIN` is added to the Zod env schema in `backend/src/config/env.ts` as:

```typescript
CORS_ORIGIN: z.string().url().default('http://localhost:5173'),
```

**Acceptance criteria:** Preflight OPTIONS requests from `localhost:5173` return `200` with correct `Access-Control-Allow-Origin` header.

---

### TASK 3 | Frontend Axios Client Verification & Fix

**File: `src/api/client.ts`**

Ensure the Axios instance has ALL of the following. If already correct, output `"✅ Already correct"`. If missing or wrong, output the complete corrected file:

```typescript
import axios from 'axios';
import { env } from '../env';

const apiClient = axios.create({
  baseURL: env.VITE_API_BASE_URL,
  withCredentials: true,           // sends HttpOnly refresh cookie on every request
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor: attach access token from Zustand store
apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: single-flight refresh on 401
let isRefreshing = false;
let refreshQueue: Array<(token: string) => void> = [];

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve) => {
          refreshQueue.push((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(apiClient(originalRequest));
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { data } = await axios.post(
          `${env.VITE_API_BASE_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        const newToken = data.data.accessToken;
        useAuthStore.getState().setAccessToken(newToken);
        refreshQueue.forEach((cb) => cb(newToken));
        refreshQueue = [];
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        useAuthStore.getState().logout();
        refreshQueue = [];
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
```

**Acceptance criteria:** A login followed by an API call sends the JWT in the Authorization header. A simulated 401 triggers exactly one refresh call, not multiple.

---

### TASK 4 | API Service Map Audit

**Files: `src/api/*.api.ts`**

For EACH API module, verify every function calls the correct backend endpoint. Output a table:

| Frontend function | Calls endpoint | HTTP method | Correct? |
|---|---|---|---|
| `auth.login()` | `/auth/login` | POST | ✅ / ❌ |
| ... | ... | ... | ... |

Then produce corrected files **only** for modules that have errors. Do not rewrite correct files.

Key endpoint mappings to verify:

- **Auth:** `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`
- **Users:** `/users/me` (GET + PATCH), `/users/me/addresses` (GET, POST, PATCH :id, DELETE :id)
- **Products:** `/products` (GET with filters), `/products/search?q=`, `/products/featured`, `/products/:slug`
- **Categories:** `/categories` (GET tree), `/categories/:slug`
- **Cart:** `/cart` (GET, POST, DELETE), `/cart/:cartItemId` (PATCH, DELETE)
- **Orders:** `/orders` (GET, POST), `/orders/:id` (GET), `/orders/:id/cancel` (PATCH)
- **Admin:** `/admin/orders` (GET), `/admin/orders/:id/status` (PATCH), `/admin/products/low-stock` (GET)
- **Media:** `/media/upload` (POST multipart), `/media/:cloudinaryId` (DELETE)

---

### TASK 5 | Zustand Auth Store Integration

**File: `src/store/authStore.ts`**

Ensure the store has:

- `accessToken: string | null` — in-memory only, never persisted
- `user: User | null` — profile data
- `isAuthenticated: boolean` — derived from `accessToken !== null`
- `setAccessToken(token: string): void`
- `setUser(user: User): void`
- `logout(): void` — clears token + user + calls `/auth/logout` endpoint

On app boot (`src/main.tsx` or `src/App.tsx`), add a silent re-hydration attempt:

```typescript
// On mount, attempt silent token refresh to restore session from HttpOnly cookie
useEffect(() => {
  authApi.refresh()
    .then((data) => {
      authStore.setAccessToken(data.accessToken);
      return userApi.getMe();
    })
    .then((user) => authStore.setUser(user))
    .catch(() => {
      // No valid session — stay logged out, this is normal
    });
}, []);
```

**Acceptance criteria:** Refreshing the browser restores the logged-in session without re-entering credentials, provided the refresh cookie is still valid.

---

### TASK 6 | Type Definitions

**File: `src/types/api.ts`** (create or update)

Generate TypeScript interfaces matching the backend Prisma schema exactly. Use these field names verbatim:

```typescript
export interface User {
  id: number;
  email: string;
  name: string;
  phone: string | null;
  role: 'CUSTOMER' | 'ADMIN';
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  id: number;
  userId: number;
  label: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  country: string;
  isDefault: boolean;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  imageUrl: string | null;
  parentId: number | null;
  isActive: boolean;
  children?: Category[];
}

export interface ProductImage {
  id: number;
  cloudinaryId: string;
  url: string;
  altText: string | null;
  isPrimary: boolean;
}

export interface ProductVariant {
  id: number;
  sku: string;
  size: string;
  color: string;
  stock: number;
  priceOverride: number | null; // paise
  status: 'ACTIVE' | 'DISCONTINUED' | 'OUT_OF_STOCK';
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  basePrice: number; // paise — divide by 100 for display
  categoryId: number;
  category?: Category;
  isFeatured: boolean;
  isDeleted: boolean;
  images: ProductImage[];
  variants: ProductVariant[];
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  id: number;
  variantId: number;
  quantity: number;
  variant: ProductVariant & { product: Product };
}

export interface Cart {
  items: CartItem[];
  subtotal: number;       // paise
  gstAmount: number;      // paise
  total: number;          // paise
  shippingCharge: number; // paise
}

export interface OrderItem {
  id: number;
  productName: string;    // snapshot at order time
  variantSku: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;      // paise snapshot
  gstRate: number;
  gstAmount: number;
}

export interface Order {
  id: number;
  userId: number;
  status: 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  paymentStatus: 'UNPAID' | 'PAID' | 'REFUNDED';
  subtotal: number;
  gstTotal: number;
  shippingCharge: number;
  grandTotal: number;
  items: OrderItem[];
  address: Address;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
```

---

### TASK 7 | PriceDisplay Utility Verification

**File: `src/components/ui/PriceDisplay.tsx`** (or wherever the price formatter lives)

Verify the formatter divides by 100 and formats as Indian Rupees:

```typescript
export const formatPrice = (paise: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(paise / 100);
};
// formatPrice(49900)  → "₹499"
// formatPrice(149900) → "₹1,499"
```

If the existing implementation is already correct, output `"✅ Already correct"`. If wrong, output the corrected file.

---

### TASK 8 | Product Image Cloudinary Integration

**Files: `src/components/product/ProductCard.tsx`** and **`src/components/product/ProductImageGallery.tsx`**

Ensure product images are built from `cloudinaryId` using this pattern:

```typescript
const getCloudinaryUrl = (cloudinaryId: string | null | undefined, width = 400): string => {
  if (!cloudinaryId) {
    // Local development fallback — use a placeholder
    return `https://placehold.co/${width}x${Math.round(width * 1.25)}/1a1a2e/ffffff?text=QuickXKart`;
  }
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  return `https://res.cloudinary.com/${cloudName}/image/upload/f_auto,q_auto,w_${width}/${cloudinaryId}`;
};
```

This ensures the frontend works in local development even without real Cloudinary images.

---

### TASK 9 | Product CSV Import Script

**File: `backend/scripts/importProducts.ts`** (create this file)

Write a standalone TypeScript script that:

1. **Reads** the CSV file at the path provided as `process.argv[2]`
2. **Detects encoding** — handle UTF-8 with BOM
3. **Parses** using the `csv-parse` npm package (NOT papaparse — this is Node.js)
4. **Maps columns** based on the column inspection done in Step A of Part 2
5. **Upserts categories** first (extract unique category names, find-or-create in DB)
6. **Imports each product** using Prisma transactions:

```
For each CSV row:
  a. Find or create Category by name
  b. Generate slug from product name (use existing util at src/utils/slugify.ts)
  c. Convert price to paise (multiply by 100, parse as integer)
  d. Upsert Product (unique on slug — safe to re-run)
  e. Upsert Variants (size + color from CSV, default stock = 10 if not in CSV)
  f. Add ProductImage with cloudinaryId = null and url = placeholder
     (real images uploaded later via admin panel)
```

7. **Logs progress** every 10 rows: `"Imported 10/80 products..."`
8. **Outputs final summary**: `"✅ Import complete: 80 products, 240 variants, 12 categories created"`
9. **Is idempotent** — re-running on the same file does NOT create duplicates
10. **Handles errors** gracefully — one bad row logs a warning and skips, does NOT abort the entire import

**Required package — add to `backend/package.json` devDependencies:**

```json
"csv-parse": "^5.x.x"
```

(Verify the latest version with `npm show csv-parse version` before pinning.)

**Script usage:**

```bash
cd backend
npx tsx scripts/importProducts.ts "/path/to/Product (product.template) (7).csv"
```

**Output the complete script — no stubs, no TODO comments.**

---

### TASK 10 | npm Script Registration

**File: `backend/package.json`**

Add this to the `scripts` section:

```json
"import:products": "tsx scripts/importProducts.ts"
```

So the command becomes:

```bash
npm run import:products -- "/path/to/Product (product.template) (7).csv"
```

---

### TASK 11 | Admin Seed Verification

Verify that `backend/prisma/seed.ts` (or `seed.js`) creates:

- 1 ADMIN user
- At least 5 base categories: Men, Women, Kids, Accessories, Footwear

If the seed file doesn't create categories, add them. Output the complete corrected seed file.

---

## PART 4 — VERIFICATION CHECKLIST

After completing all tasks, output this checklist with ✅ or ❌ for each item based on what you actually built:

**Connection:**
- [ ] Backend CORS allows `http://localhost:5173` with credentials
- [ ] Frontend Axios sends `withCredentials: true`
- [ ] Frontend Axios attaches Bearer token from Zustand on every request
- [ ] 401 response triggers exactly one refresh attempt (no infinite loop)
- [ ] Session survives browser refresh (silent rehydration from cookie)

**Types & Data:**
- [ ] All frontend types match backend Prisma schema field names exactly
- [ ] All prices displayed as ₹ (divide by 100 from paise)
- [ ] Product images fall back gracefully when `cloudinaryId` is null
- [ ] Cart GST totals come from backend (not calculated in frontend)

**CSV Import:**
- [ ] Import script reads the correct CSV file
- [ ] Every required Prisma field is populated (or has a valid default)
- [ ] Script is idempotent (safe to re-run)
- [ ] Categories are auto-created from CSV data
- [ ] Each product gets at least one variant with stock > 0

**Local Dev:**
- [ ] `npm run dev` starts frontend at `localhost:5173` without errors
- [ ] `npm run dev` in backend starts at `localhost:5000` without errors
- [ ] `GET http://localhost:5000/health` returns `{ status: 'ok' }`
- [ ] `GET http://localhost:5000/ready` returns `{ status: 'ready' }`

---

## PART 5 — WHAT NOT TO DO

- ❌ Do NOT refactor or redesign any existing frontend component
- ❌ Do NOT change the backend's authentication logic (JWT, bcrypt, token rotation)
- ❌ Do NOT change any existing Prisma migrations
- ❌ Do NOT store access tokens in localStorage, sessionStorage, or cookies
- ❌ Do NOT hardcode any URLs, secrets, or credentials in source files
- ❌ Do NOT use `any` type in TypeScript
- ❌ Do NOT truncate file outputs with `...` or `// rest of the code`
- ❌ Do NOT assume column names in the CSV — inspect first (Step A)
- ❌ Do NOT skip the column mapping table before writing the import script
- ❌ Do NOT calculate GST on the frontend — always trust the backend total

---

## PART 6 — HOW TO DELIVER YOUR OUTPUT

For every file you create or modify:

1. State the full file path relative to project root
2. State whether this is **CREATE** (new file) or **MODIFY** (existing file changed)
3. Output the **complete file** — every line, no truncation
4. After the file, state the acceptance criteria that is now met

**Begin with Part 2 (Steps A, B, C) immediately. Do not ask clarifying questions — inspect the files and proceed.**
