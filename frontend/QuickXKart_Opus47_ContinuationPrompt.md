# QuickXKart Frontend — Opus 4.7 Continuation Prompt
> **Paste this entire prompt at the start of the new session.**
> **Purpose:** Resume frontend build from Task 10. All prior context is embedded inline — do not re-read the PRD or PLAN unless a spec detail is absent from this document.

---

## ◈ CURRENT STATE SNAPSHOT

**Tasks Complete (do not re-implement):**
- ✅ T01 Foundation & Config — `env.ts`, `vite.config.ts`, `tailwind.config.ts`, `.env.example`, `tsconfig.json`
- ✅ T02 GSAP/Lenis Sync — `lib/lenis.ts`, `lib/gsap.ts`, `lib/queryClient.ts`, `lib/razorpay.ts`, `lib/formatters.ts`
- ✅ T03 API Client — `api/client.ts` + all `*.api.ts` modules, single-flight refresh interceptor
- ✅ T03.5 MSW Mocking — `src/mocks/browser.ts`, `src/mocks/handlers.ts`
- ✅ T04 Stores & Hooks — `store/authStore.ts`, `store/cartStore.ts`, `store/uiStore.ts`, all `hooks/*.ts`
- ✅ T05 GLSL Shaders — `shaders/particleField.{vert,frag}.glsl`, `heroNoise.{vert,frag}.glsl`, `fabricRipple.{vert,frag}.glsl`
- ✅ T06 UI Primitives — `components/ui/*.tsx` (Button, Badge, GlassCard, PremiumCard, Input, Select, Checkbox, Toast, Spinner, Skeleton, StarRating, PriceDisplay, SizeGuide, Modal, Drawer, ErrorBoundary)
- ✅ T07 Animation Wrappers — `components/animations/*.tsx` (SplitText, RevealOnScroll, MagneticButton, TextScramble, CountUp, MarqueeStrip, ParallaxLayer, CustomCursor)
- ✅ T08 3D Components — `components/three/*.tsx` (ParticleField, HeroCanvas, CategoryOrb, FabricRipple, PostProcessing, CartPortal)
- ✅ T09 Layout & Navigation — `components/layout/*.tsx` (Logo, Navbar, MobileNav, PageTransition, Footer, RootLayout, index.ts)

**Verified working (T09 state):**
- `npm run typecheck` → 0 errors
- `npm run build` → ✓ built in 694ms, three-vendor async chunk emitting (877kB)
- Navbar: transparent → scrolled at 80px via ScrollTrigger ✓
- PageTransition: magenta curtain GSAP timeline on pathname change ✓
- Z-index stack: ParticleField(-1) / Content(0) / Navbar(60) / MobileNav(100) / Curtain(1500) / Cursor(2000+) ✓
- `main.tsx` already has `<BrowserRouter>` + `<QueryClientProvider>` ✓

**Next task to execute: TASK 10 — Product Components**

---

## ◈ IMMUTABLE RULES (read once, follow always)

1. **One task at a time.** Complete → `typecheck` → confirm → next.
2. **Zero `any`.** TypeScript strict mode is on. Every type must be explicit.
3. **Zero re-implementation.** If a file exists from T01–T09, import it. Never rewrite it.
4. **Typecheck gate.** Run `npm run typecheck` before calling any task done. Fix all errors before proceeding.
5. **Build gate.** Run `npm run build` after T10, T11, T15, T18, T19. Chunk sizes must not regress.
6. **Mock-first resilience.** All data-fetching components must handle MSW mock data gracefully when backend is offline.
7. **Reduced-motion respect.** Every GSAP and Three.js animation must be gated: `if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches)`.
8. **3D flag.** All `<Canvas>` mounts must be gated: `if (env.VITE_ENABLE_3D)`.
9. **Cloudinary images.** Always apply `f_auto,q_auto,w_{size}` transforms. Provide a local placeholder `<div className="bg-bg-surface aspect-[3/4]" />` when `cloudinaryId` is falsy.
10. **Paise everywhere.** All prices from the API are in paise (integer). Use `formatINR(paise)` from `lib/formatters.ts`. Never do division inline.

---

## ◈ DESIGN TOKENS (reference — do not redefine)

These exist in `tailwind.config.ts` and `index.css`. Use the CSS custom property names or Tailwind classes:

| Token | Value |
|---|---|
| `--color-brand-navy` | `#0B1D6E` |
| `--color-brand-magenta` | `#D4006A` |
| `--color-brand-magenta-lt` | `#FF2D87` |
| `--color-gold` | `#C8963E` |
| `--color-bg-deep` | `#05061A` |
| `--color-bg-mid` | `#0D1235` |
| `--color-bg-surface` | `#121A45` |
| `--color-glass` | `rgba(255,255,255,0.04)` |
| `--color-glass-border` | `rgba(255,255,255,0.10)` |
| `--font-display` | `'Bebas Neue'` |
| `--font-editorial` | `'Playfair Display'` |
| `--font-body` | `'DM Sans'` |
| `--font-label` | `'DM Mono'` |

Glass card recipe (apply via `GlassCard` component):
```css
background: var(--color-glass);
border: 0.67px solid var(--color-glass-border);
backdrop-filter: blur(16px);
box-shadow: rgba(255,255,255,0.06) 0px 0px 0px 1px, rgba(0,0,0,0.5) 0px 24px 48px -12px, rgba(212,0,106,0.08) 0px 0px 60px -20px;
```

---

## ◈ TASK 10 — Product Components
**Path:** `src/components/product/*.tsx`

### ProductCard.tsx
```tsx
// Props
interface ProductCardProps {
  product: Product;           // from src/types/product.ts
  index?: number;             // for stagger delay
  onQuickView?: (id: string) => void;
}

// Layout
<article className="group relative overflow-hidden rounded-lg">
  <div className="relative overflow-hidden aspect-[3/4]">
    {/* Cloudinary img — f_auto,q_auto,w_400 — placeholder div if no cloudinaryId */}
    <img className="w-full h-full object-cover group-hover:scale-[1.08] transition-transform duration-700" />
    <div className="absolute inset-0 bg-gradient-to-t from-bg-deep/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    {/* WishlistButton — absolute top-3 right-3 */}
    {/* QuickView button — absolute bottom-4, translate-y-4→0 on hover */}
    {/* New/Sale badges — absolute top-3 left-3 */}
  </div>
  <div className="p-3">
    <p className="font-label text-[--color-text-muted]">{category.name}</p>
    <h3 className="font-editorial">{product.name}</h3>
    <PriceDisplay paise={variant.price} gstRate={product.gstRate} />
  </div>
</article>
```

**Stagger animation (apply in ProductGrid, not here):**
- Entry: `y: 60→0`, `opacity: 0→1`, `duration: 0.6`, `ease: [0.25, 0.1, 0.25, 1]`
- Use ScrollTrigger `batch` on the grid container

---

### ProductGrid.tsx
- Responsive: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`, `gap-6`
- Props: `products: Product[]`, `isLoading: boolean`, `skeletonCount?: number`
- When `isLoading`: render `<ProductCardSkeleton />` × `skeletonCount` (default 20)
- On mount: `ScrollTrigger.batch('.product-card', { onEnter: staggerReveal, start: "top 85%" })`
- Framer Motion `<AnimatePresence mode="popLayout">` on card list for filter transitions
- Export `ProductGridSkeleton` as named export (reused in pages)

---

### ProductFilters.tsx
- **Desktop:** 260px left sidebar, collapsible tree
- **Mobile:** Bottom sheet — Framer Motion `AnimatePresence`, `y: "100%"→"0%"`
- Filters to render: Category tree (from `/api/v1/categories`), Price dual-range slider (min/max in paise, display in ₹), Size checkboxes (XS S M L XL XXL + 32 36 38 40), Color swatches (circular 20px chips), Sort dropdown (Newest | Price ↑ | Price ↓ | Popularity)
- **URL sync:** All filter state via `useSearchParams`. On change: update URL, parent re-fetches.
- Active filter count badge on mobile trigger button

---

### ProductImageGallery.tsx
- Main image: `aspect-[3/4]`, Framer Motion `AnimatePresence` cross-fade on thumbnail click (`key={activeIndex}`)
- Thumbnail strip: 5 thumbs, `72×96px`, border on active (1px magenta)
- Mobile: swipeable (`onPointerDown`, `onPointerMove`, `onPointerUp` delta detection)
- Pinch-to-zoom: use `react-medium-image-zoom` if available, else CSS `transform-origin` on click

---

### ProductVariantSelector.tsx
- Color chips: 32px circles, ring on selected (`ring-2 ring-brand-magenta ring-offset-2 ring-offset-bg-mid`)
- Size chips: `DM Mono`, rectangular, `disabled:opacity-40 disabled:cursor-not-allowed` for OOS
- On variant change: trigger Framer Motion `layout` animation on price display

---

### ProductReviews.tsx
- Summary bar: avg rating (large), star breakdown bars (5→1)
- List: reviewer name, date, rating, comment (DOMPurify sanitized), `verified purchase` badge
- Pagination: 5 reviews/page
- API: `GET /api/v1/products/:id/reviews` (TanStack Query)

---

### RelatedProducts.tsx
- Horizontal scroll strip with snap: `overflow-x-auto snap-x snap-mandatory`
- 6 cards, `min-w-[240px]`
- API: `GET /api/v1/products?categoryId={id}&limit=6&exclude={currentId}`

---

### QuickViewModal.tsx (new file)
- Framer Motion `scale: 0.95→1, opacity: 0→1`
- Backdrop: `backdrop-blur-sm bg-brand-magenta/10`
- Content: `ProductImageGallery` + `ProductVariantSelector` + Add to Cart button
- Focus trap via `Modal` component from `components/ui/Modal.tsx`

---

**T10 Acceptance:**
- [ ] `typecheck` → 0 errors
- [ ] Cards stagger on scroll entry via `ScrollTrigger.batch`
- [ ] Cloudinary placeholder renders without crash when `cloudinaryId` is null
- [ ] Filter URL sync works (change filter → URL updates → grid re-fetches)
- [ ] QuickViewModal focus-traps correctly

---

## ◈ TASK 11 — Cart Components
**Path:** `src/components/cart/*.tsx`

### CartDrawer.tsx
- Right-side drawer, `w-[420px]` on desktop / `w-full max-w-[420px]` mobile
- Framer Motion: `x: "100%"→"0%"`, `ease: [0.32, 0.72, 0, 1]`, `duration: 0.4`
- Opened via `uiStore.openCartDrawer()` (already wired in Navbar CartPortal)
- On open: trigger `GET /api/v1/cart` (TanStack Query `refetch`)
- Backdrop: `fixed inset-0 bg-bg-deep/60 backdrop-blur-sm` with `onClick` close

### CartItem.tsx
- Image: `60×80px`, Cloudinary `w_120`
- Qty controls: `−` / count / `+` with `PATCH /api/v1/cart/:itemId` (optimistic update via `cartStore`)
- Delete: `×` icon, `DELETE /api/v1/cart/:itemId` (optimistic remove)
- Variant info: `size: M · color: Navy` — `DM Mono`, muted

### CartSummary.tsx
- Subtotal, GST breakdown (per rate group), Shipping (free ≥ ₹999 else ₹49)
- All values formatted via `formatINR(paise)`
- "Proceed to Checkout" CTA: `Button variant="primary"` → disabled + tooltip if not authenticated

**T11 Acceptance:**
- [ ] Drawer slide animation smooth at 60fps
- [ ] Optimistic qty update (no spinner — instant UI, revert on error)
- [ ] Paise→₹ formatting correct throughout
- [ ] Unauthenticated state: CTA shows "Login to Checkout"

---

## ◈ TASK 12 — Home Page
**Path:** `src/routes/Home.tsx`

**Section sequence (top → bottom):**

1. **HeroSection** (`100svh`) — `HeroCanvas` (full-bleed), `ParticleField` overlay, Bebas Neue headline (`--text-hero`), magenta CTA, `SplitText` stagger entry (chars, 0.03s each), `RevealOnScroll` for subtitle
2. **MarqueeStrip** — `MarqueeStrip` component, brand value props: "FREE DELIVERY · EASY RETURNS · COD AVAILABLE · 10,000+ STYLES"
3. **FeaturedCollections** — 3-column asymmetric grid (CSS: `grid-template-columns: 1fr 2fr 1fr`), data from `/api/v1/categories?featured=true`, `CategoryOrb` in center column, `GlassCard` side columns
4. **CategoryShowcase** — `CategoryOrb` spheres in `<Canvas>` row, 5 categories, click → navigate
5. **NewArrivals** — **Pinned horizontal scroll**: `ScrollTrigger pin:true, scrub:1` on `<section>`, cards translate-X as user scrolls. API: `/api/v1/products?sort=createdAt:desc&limit=8`
6. **TrustBadges** — 4 icons: COD, Free Returns, Secure Payments, 24h Support. Gold hairline top border. `CountUp` for stats.
7. **FeaturedProducts** — Masonry grid (CSS `columns-2 md:columns-4`), `RevealOnScroll` per card. API: `/api/v1/products?isFeatured=true`
8. **BrandStory** — Split: text left (`Playfair Display` italic quote) + WebGL right (HeroCanvas reused at 50% viewport)
9. **Newsletter** — Email input + `Button variant="gold"`, Zod `z.string().email()` validation

**API queries (TanStack Query, parallel):**
```typescript
const { data: categories } = useQuery({ queryKey: ['categories', 'featured'], ... })
const { data: newArrivals } = useQuery({ queryKey: ['products', 'new'], ... })
const { data: featured } = useQuery({ queryKey: ['products', 'featured'], ... })
```

**T12 Acceptance:**
- [ ] NewArrivals pinned horizontal scroll works with Lenis (use `ScrollTrigger.normalizeScroll(true)` if needed)
- [ ] All 3 API queries use Skeleton loading states (no CLS)
- [ ] Hero `SplitText` skipped on `prefers-reduced-motion`
- [ ] `typecheck` clean

---

## ◈ TASK 13 — Product Listing, Category & Search Pages
**Path:** `src/routes/ProductListing.tsx`, `src/routes/CategoryPage.tsx`, `src/routes/Search.tsx`

### ProductListing + CategoryPage
- Layout: `grid grid-cols-[260px_1fr]` on desktop, single column on mobile
- Sidebar: `ProductFilters` (desktop) / bottom-sheet button → `ProductFilters` (mobile)
- Main area: `ProductGrid` with `useInfiniteQuery` (TanStack v5 `useInfiniteQuery`, `getNextPageParam: (last) => last.pagination.nextCursor`)
- `LoadMore` button at bottom (not auto-infinite to respect bandwidth)
- CategoryPage adds a hero banner (category image, name, description) above the grid

### Search.tsx
- URL: `/search?q=`
- Auto-focus input on mount (`ref.current?.focus()`)
- `useSearchParams` for `q`
- 300ms debounce via `useEffect` + `setTimeout`
- API: `GET /api/v1/products/search?q={query}`
- Empty state: render a Spline 3D embed (placeholder URL: `https://prod.spline.design/placeholder`) OR animated "Nothing found" with opacity/scale Framer Motion
- Last 5 searches: `sessionStorage` with key `qxk_recent_searches`, display as chips. DOMPurify-sanitize before rendering.

**T13 Acceptance:**
- [ ] Filter URL sync persists on back/forward navigation
- [ ] `keepPreviousData: true` on product list query (no flash on filter change)
- [ ] Search debounce fires at 300ms, not on every keystroke
- [ ] Recent searches chips render safely (DOMPurify applied)

---

## ◈ TASK 14 — Product Detail Page
**Path:** `src/routes/ProductDetail.tsx`

**Layout:** `grid grid-cols-[1fr_480px] gap-12` — left (gallery + FabricRipple), right (all product info)

**Right panel sequence:**
1. `ProductBreadcrumb` (category → product name)
2. `<h1>` — Playfair Display
3. `StarRating` + review count link (scrolls to `#reviews`)
4. `PriceDisplay` — MRP strikethrough + sale price + GST note
5. `ProductVariantSelector` (size + color)
6. Qty selector (inline `−/+` stepper)
7. CTA row: `Button variant="primary"` "Add to Cart" + `Button variant="secondary"` "Buy Now"
8. `SizeGuide` link (opens modal)
9. Trust badges (COD / Returns / Secure — icon row)
10. Accordion: Description / Material & Care / Shipping & Returns (Framer Motion `AnimatePresence` expand)
11. Share row (copy link, WhatsApp share)

**FabricRipple integration:**
- `<Canvas>` absolutely positioned over the main product image, `pointer-events: none`
- `onPointerMove` on the image container → pass normalized UV to `u_mouse` uniform
- `u_strength` animates 0→1 on hover (`useSpring` from framer-motion), 1→0 on leave
- Mobile: auto-animate with `sin(time)` circular mouse simulation

**Add to Cart flow:**
1. `useMutation` → `POST /api/v1/cart`
2. Optimistic: `cartStore.addItem(item)` immediately
3. `uiStore.openCartDrawer()`
4. CartPortal in Navbar: GSAP bounce timeline (already built in T09 CartPortal)
5. `uiStore.showToast({ message: 'Added to cart!', variant: 'success' })`

**API:**
- `GET /api/v1/products/:slug` — product + variants
- `GET /api/v1/products/:slug/reviews` — reviews list

**T14 Acceptance:**
- [ ] FabricRipple canvas matches exact image container dimensions (use `ResizeObserver`)
- [ ] `u_strength` transition smooth on hover in/out
- [ ] Variant change triggers price/image cross-fade (Framer Motion layout)
- [ ] Add to cart triggers all 4 side-effects (optimistic, drawer, bounce, toast)
- [ ] `typecheck` clean

---

## ◈ TASK 15 — Cart, Checkout & Order Success Pages
**Path:** `src/routes/Cart.tsx`, `src/routes/Checkout.tsx`, `src/routes/OrderSuccess.tsx`

### Cart.tsx
- Layout: `grid grid-cols-[1fr_380px] gap-8` on desktop
- Left: `CartItem` list
- Right: sticky `CartSummary` + CTA
- Empty state: Three.js floating bag (simple BoxGeometry with rotation) OR Spline embed

### Checkout.tsx (Protected route)
**Single-page accordion — 3 steps, Framer Motion `AnimatePresence`:**

**Step 1 — Address**
- `GET /api/v1/users/me/addresses` → list saved addresses (radio select)
- "Add new address" → modal with RHF form + Zod schema:
  ```typescript
  z.object({
    name: z.string().min(2),
    phone: z.string().regex(/^[6-9]\d{9}$/),  // Indian mobile
    pincode: z.string().length(6).regex(/^\d+$/),
    addressLine1: z.string().min(5),
    city: z.string().min(2),
    state: z.string().min(2),
  })
  ```

**Step 2 — Review Order**
- Items list, price breakdown identical to `CartSummary`
- "Confirm & Pay" → triggers Step 3

**Step 3 — Payment**
```typescript
// Sequence:
// 1. POST /api/v1/orders → { orderId, razorpayOrderId, amount }
// 2. loadRazorpayScript() from lib/razorpay.ts
// 3. new window.Razorpay({ key: env.VITE_RAZORPAY_KEY_ID, order_id: razorpayOrderId, ... })
// 4. handler: POST /api/v1/orders/:id/verify-payment → navigate('/order-success/:id')
// Theme: { color: '#D4006A' }
```

### OrderSuccess.tsx
- Full-screen: `bg-bg-deep`, centered content
- Confetti burst on mount: Three.js `Points`, 500 particles in brand colors, gravity + fade over 3s
- Headline: `"YOUR ORDER IS CONFIRMED"` Bebas Neue, SplitText char animation (stagger 0.04s, delay 0.3s after mount)
- Order card: glass card with order ID, items, total, estimated delivery
- CTAs: "Track Order" + "Continue Shopping"

**T15 Acceptance:**
- [ ] Checkout accordion step transitions are smooth (no layout jump)
- [ ] Razorpay test mode payment completes successfully (test key: `rzp_test_*`)
- [ ] Confetti burst disposes Three.js geometry/material after 4s (no memory leak)
- [ ] Address phone validation rejects non-Indian numbers

---

## ◈ TASK 16 — Auth & Profile Pages
**Path:** `src/routes/Login.tsx`, `src/routes/Register.tsx`, `src/routes/Profile.tsx`, `src/routes/Orders.tsx`, `src/routes/OrderDetail.tsx`

### Login.tsx + Register.tsx
**Layout:** `grid grid-cols-2` — left half: `ParticleField <Canvas>` + brand headline; right half: `GlassCard` form panel

**Login form (RHF + Zod):**
```typescript
z.object({ email: z.string().email(), password: z.string().min(8) })
```
- On success: `authStore.setAuth(token, user)` → navigate to `/` or `redirectTo` param
- "Remember me": checkbox (pass `rememberMe: true` to backend → longer-lived cookie)

**Register form:**
```typescript
z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8).regex(/(?=.*[A-Z])(?=.*\d)/),
  confirmPassword: z.string()
}).refine(d => d.password === d.confirmPassword, { path: ['confirmPassword'], message: 'Passwords must match' })
```
- On success: auto-login via `authStore.setAuth()` → navigate home

**GSAP field stagger (on mount):**
```typescript
gsap.from('.auth-field', { y: 20, opacity: 0, stagger: 0.05, duration: 0.4, ease: 'power2.out' })
```

### Profile.tsx
- Sidebar tabs: Personal Info / Address Book / Security (password change)
- `PATCH /api/v1/users/me` on save (RHF `isDirty` gate — only submit if changed)

### Orders.tsx
- Paginated table: date, order ID, status badge, total, "View" link
- Status badge colors: PENDING(gold) / CONFIRMED(info) / SHIPPED(magenta) / DELIVERED(success) / CANCELLED(error)

### OrderDetail.tsx
- Animated status timeline: `[PENDING → CONFIRMED → SHIPPED → DELIVERED]`
- Active step: magenta filled circle + connecting line fills left→right via GSAP `scaleX` on mount
- Cancel button: visible if `status === 'PENDING' || status === 'CONFIRMED'`

**T16 Acceptance:**
- [ ] Login/register split-screen renders ParticleField canvas on left without overflow
- [ ] Auth token stored only in `authStore` (Zustand memory) — never `localStorage`
- [ ] Order status timeline animation skipped on `prefers-reduced-motion`

---

## ◈ TASK 17 — Admin Dashboard
**Path:** `src/routes/admin/*.tsx`

**Layout:** `grid grid-cols-[240px_1fr]` — `AdminSidebar` + content area

### AdminSidebar.tsx
- Links: Dashboard / Products / Categories / Orders / Media / Low Stock
- Active link: left-side magenta bar (`border-l-2 border-brand-magenta`)
- Lighter theme: `bg-bg-surface` sidebar, `bg-bg-light` content (uses `--color-bg-light: #F4F0FF`)

### AdminDashboard.tsx
- 4 `StatsCard` widgets: Today's Orders / Weekly Revenue / Low Stock Count / Pending Orders
- Recent orders: `DataTable` component (sortable columns, 10 rows)
- API: `GET /api/v1/admin/products/low-stock`, `GET /api/v1/admin/orders?limit=10`

### AdminProducts.tsx
- `DataTable` with columns: Image / Name / Category / Price / Stock / Status / Actions
- Actions: Edit (modal) / Delete (confirm dialog) / Toggle Active
- `POST /api/v1/admin/products`, `PATCH /api/v1/admin/products/:id`, `DELETE`
- `MediaUploader.tsx`: drag-drop zone → Cloudinary upload (via backend proxy `/api/v1/admin/media/upload`)

### AdminOrders.tsx
- Filters: status dropdown + date range
- Status update: inline select → `PATCH /api/v1/admin/orders/:id` with `{ status }`

### RequireAdmin.tsx (guard)
```typescript
const { user } = useAuthStore();
if (!user || user.role !== 'ADMIN') return <Navigate to="/403" replace />;
return <Outlet />;
```

**T17 Acceptance:**
- [ ] Non-admin users redirected to `/403`
- [ ] DataTable columns are sortable (client-side for ≤100 rows)
- [ ] No Three.js/heavy animations in admin (performance-conscious)

---

## ◈ TASK 18 — Routing & Main Assembly
**Path:** `src/routes/index.tsx`, `src/App.tsx`, `src/main.tsx`

**Route tree (React Router v7, all pages lazy via `React.lazy`):**
```typescript
// Public
/                    → Home
/products            → ProductListing
/products/:slug      → ProductDetail
/category/:slug      → CategoryPage
/search              → Search

// Auth (redirect to / if already logged in)
/login               → Login
/register            → Register

// Protected (RequireAuth guard)
/cart                → Cart
/checkout            → Checkout
/order-success/:id   → OrderSuccess
/profile             → Profile
/orders              → Orders
/orders/:id          → OrderDetail

// Admin (RequireAdmin guard — nested under RequireAuth)
/admin               → AdminDashboard
/admin/products      → AdminProducts
/admin/categories    → AdminCategories
/admin/orders        → AdminOrders
/admin/media         → AdminMedia

// Utility
/403                 → Forbidden (inline component, no lazy)
*                    → NotFound (inline component, no lazy)
```

**Provider order in `main.tsx`:**
```tsx
<LenisProvider>
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </QueryClientProvider>
</LenisProvider>
```

**Lazy chunk split confirmation** — `vite.config.ts` manualChunks (already set in T01, verify):
```typescript
manualChunks: {
  'vendor-three': ['three', '@react-three/fiber', '@react-three/drei', '@react-three/postprocessing'],
  'vendor-gsap': ['gsap'],
  'vendor-framer': ['framer-motion'],
}
```

**T18 Acceptance:**
- [ ] All routes lazy-loaded with `<Suspense fallback={<Spinner />}>`
- [ ] `RequireAuth` redirects unauthenticated → `/login?redirectTo={currentPath}`
- [ ] After login, user returned to `redirectTo` path
- [ ] Three.js chunk remains async (not in main bundle)

---

## ◈ TASK 19 — Final QA & Optimization Pass

Run this checklist in sequence. Fix every item before marking done.

### Security
- [ ] `grep -r "localStorage" src/` → result must be empty (tokens never in localStorage)
- [ ] Single-flight refresh: concurrent 401s must queue, not race. Verify `api/client.ts` refresh logic.
- [ ] All user-generated HTML fields (reviews, descriptions): `DOMPurify.sanitize()` applied before `dangerouslySetInnerHTML`
- [ ] `npm audit --audit-level=high` → 0 high/critical
- [ ] Admin routes: `user.role === 'ADMIN'` check in both `RequireAdmin.tsx` and any admin API call that renders conditional UI

### Performance
- [ ] `npm run build` → three-vendor chunk is async (not in `index-*.js`)
- [ ] All product images use Cloudinary transforms: `f_auto,q_auto,w_{400|800|1200}` based on usage
- [ ] All list pages use `<ProductCardSkeleton />` — no raw spinners that cause CLS
- [ ] `ParticleField` reduces count to 3000 on `window.innerWidth < 768`
- [ ] `CartPortal <Canvas>` uses `frameloop="demand"`

### Accessibility
- [ ] Tab through full nav + product card + checkout form — logical focus order
- [ ] All interactive elements have visible focus ring (`:focus-visible` ring in Tailwind)
- [ ] `prefers-reduced-motion` query disables: GSAP timelines, `SplitText` stagger, Three.js `useFrame` rotations, `MarqueeStrip` animation
- [ ] `aria-label` on icon-only buttons (wishlist, cart, close)
- [ ] `<img>` elements have descriptive `alt` attributes

### Final build
- [ ] `npm run typecheck` → 0 errors
- [ ] `npm run build` → green, all chunks reasonable
- [ ] `vercel.json` exists in project root with SPA fallback routes + asset cache headers

---

## ◈ FILE MAP QUICK REFERENCE

```
src/
├── main.tsx               ← BrowserRouter + QueryClientProvider + LenisProvider ← DONE
├── App.tsx                ← Route tree ← T18
├── env.ts                 ← DONE
├── routes/
│   ├── index.tsx          ← T18
│   ├── Home.tsx           ← T12
│   ├── ProductListing.tsx ← T13
│   ├── ProductDetail.tsx  ← T14
│   ├── CategoryPage.tsx   ← T13
│   ├── Search.tsx         ← T13
│   ├── Cart.tsx           ← T15
│   ├── Checkout.tsx       ← T15
│   ├── OrderSuccess.tsx   ← T15
│   ├── Login.tsx          ← T16
│   ├── Register.tsx       ← T16
│   ├── Profile.tsx        ← T16
│   ├── Orders.tsx         ← T16
│   ├── OrderDetail.tsx    ← T16
│   └── admin/             ← T17
├── components/
│   ├── layout/            ← DONE (T09)
│   ├── three/             ← DONE (T08)
│   ├── animations/        ← DONE (T07)
│   ├── ui/                ← DONE (T06)
│   ├── product/           ← T10
│   └── cart/              ← T11
├── store/                 ← DONE (T04)
├── api/                   ← DONE (T03)
├── lib/                   ← DONE (T02)
├── hooks/                 ← DONE (T04)
├── shaders/               ← DONE (T05)
└── types/                 ← DONE (T01)
```

---

## ◈ EXECUTION ORDER

Execute strictly: **T10 → T11 → T12 → T13 → T14 → T15 → T16 → T17 → T18 → T19**

After each task:
1. `npm run typecheck` → 0 errors (mandatory gate)
2. State: "Task XX complete. Typecheck clean. Ready for Task XX+1."
3. Wait for acknowledgment before proceeding to next task.

**You are now clear to begin Task 10 — Product Components.**
