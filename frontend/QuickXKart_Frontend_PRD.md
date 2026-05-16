# QuickXKart — Frontend PRD (v1.0)
> **For:** Gemini 2.5 Pro (planning) → Claude Opus 4.7 (execution)  
> **Stack:** React 19 + Vite + TypeScript + Tailwind v4 + Three.js / R3F + GSAP + Lenis + Framer Motion  
> **Host:** Vercel | **Backend:** Hostinger VPS (Express 5 + Prisma + MySQL)  
> **Brand:** Indian Fashion E-Commerce — Premium, Vibrant, Immersive

---

## ⚠️ MANDATORY FIRST STEP — Dependency Verification

Before writing any `package.json` or install command, **web search** every dependency:
- `"npm <package-name> latest version 2025"`
- `"<package-name> CVE security advisory"`
- Cross-check with `npm show <pkg> version`

State in replies what was verified. Never silently copy version numbers from this file.

**Packages to verify (names only):**

| Package | What to Verify |
|---|---|
| `react`, `react-dom` | Latest stable v19 line |
| `vite` | Latest stable |
| `typescript` | Latest stable |
| `tailwindcss` | Latest stable v4 |
| `@react-three/fiber` | Latest + R19 compatibility |
| `@react-three/drei` | Latest + fiber peer compatibility |
| `three` | Latest stable |
| `gsap` | Latest stable (Club GSAP not required — OSS version) |
| `@studio-freight/lenis` OR `lenis` | Latest stable |
| `framer-motion` | Latest stable |
| `axios` | Latest stable |
| `@tanstack/react-query` | Latest stable v5 |
| `react-router-dom` | Latest stable v7 |
| `react-hook-form` | Latest stable |
| `zod` | Latest stable |
| `zustand` | Latest stable |
| `dompurify` | Latest + advisory |
| `@types/three` | Match three version |
| `razorpay` (types) | Check official Razorpay JS SDK docs |

Run `npm audit` after install — fix all high/critical.

---

## 1. Project Identity

| Field | Value |
|---|---|
| **Name** | QuickXKart |
| **Tagline** | "Premium Global Fashion & Tech — Straight To Your Home" |
| **Category** | Indian Fashion E-Commerce |
| **Target Market** | All of India — mobile-first audience |
| **Logo** | Blue + Magenta gradient cart/globe icon + bold QUICKXKART wordmark |
| **Backend Base URL** | `VITE_API_BASE_URL` (env var — Zod validated) |
| **Auth Strategy** | JWT access token in memory + HttpOnly refresh cookie |
| **Payment** | Razorpay (Indian payment gateway) |
| **Media CDN** | Cloudinary |

---

## 2. Design Philosophy

### 2.1 Core Direction

**"Festive Futurism"** — Combine the vibrant warmth of Indian festive aesthetics with ultra-modern 3D web technology. Every screen should feel like opening a premium gift box: rich color, tactile depth, and motion that feels meaningful rather than decorative.

The two reference design systems inform the approach:
- **AURA** contributes: grid-dominant layout, glass surfaces, Bebas Neue-style editorial display typography, dot-matrix WebGL backgrounds, gold warmth
- **Auralis** contributes: bounded flex composition, orange-warm gradient accents, technical atmospheric WebGL shaders, controlled glass depth

### 2.2 Design System

#### Colors

```css
:root {
  /* Brand Core */
  --color-brand-navy:       #0B1D6E;   /* Deep Indian Navy (logo blue) */
  --color-brand-magenta:    #D4006A;   /* Logo pink-magenta */
  --color-brand-magenta-lt: #FF2D87;   /* Hover/accent variant */

  /* Gold — Indian festive warmth */
  --color-gold:             #C8963E;
  --color-gold-light:       #E8B84B;

  /* Backgrounds */
  --color-bg-deep:          #05061A;   /* Page dark bg */
  --color-bg-mid:           #0D1235;   /* Card bg */
  --color-bg-surface:       #121A45;   /* Elevated surface */
  --color-bg-light:         #F4F0FF;   /* Light sections */

  /* Glass */
  --color-glass:            rgba(255, 255, 255, 0.04);
  --color-glass-border:     rgba(255, 255, 255, 0.10);

  /* Text */
  --color-text-primary:     #FFFFFF;
  --color-text-secondary:   #A8B3D8;
  --color-text-muted:       #5C6A96;
  --color-text-dark:        #0B1D6E;   /* On light backgrounds */

  /* Semantic */
  --color-success:          #22C55E;
  --color-warning:          #F59E0B;
  --color-error:            #EF4444;
  --color-info:             #3B82F6;

  /* Gradients */
  --gradient-brand:         linear-gradient(135deg, #0B1D6E 0%, #D4006A 100%);
  --gradient-gold:          linear-gradient(135deg, #C8963E 0%, #E8B84B 100%);
  --gradient-hero:          radial-gradient(ellipse at 60% 50%, rgba(212, 0, 106, 0.3) 0%, rgba(11, 29, 110, 0.8) 60%, #05061A 100%);
  --gradient-glass:         linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%);
}
```

#### Typography

```css
/* Load via @font-face or Google Fonts / Fontsource */
--font-display:   'Bebas Neue',   sans-serif;   /* Hero headings */
--font-editorial: 'Playfair Display', serif;     /* Section headings, product names */
--font-body:      'DM Sans',      sans-serif;   /* Body copy, UI */
--font-label:     'DM Mono',      monospace;    /* Tags, badges, prices */

/* Scale */
--text-hero:     clamp(72px, 12vw, 160px);   /* Bebas Neue, weight 400 */
--text-display:  clamp(40px, 6vw, 80px);
--text-h1:       clamp(28px, 4vw, 52px);
--text-h2:       clamp(22px, 3vw, 38px);
--text-h3:       clamp(18px, 2.5vw, 28px);
--text-body-lg:  18px;
--text-body:     16px;
--text-body-sm:  14px;
--text-label:    12px;
--text-micro:    10px;
```

#### Spacing & Layout

```css
--space-base:   4px;
--space-xs:     8px;
--space-sm:     12px;
--space-md:     16px;
--space-lg:     24px;
--space-xl:     32px;
--space-2xl:    48px;
--space-3xl:    64px;
--space-4xl:    96px;
--space-section: 120px;

--max-width-content: 1440px;
--max-width-text:    720px;
--grid-columns:      12;
--grid-gap:          24px;
```

#### Elevation & Depth

```css
/* Glass card recipe */
.glass-card {
  background: var(--color-glass);
  border: 0.67px solid var(--color-glass-border);
  backdrop-filter: blur(16px);
  box-shadow:
    rgba(255, 255, 255, 0.06) 0px 0px 0px 1px,
    rgba(0, 0, 0, 0.5) 0px 24px 48px -12px,
    rgba(212, 0, 106, 0.08) 0px 0px 60px -20px;
}

/* Premium card with gradient border shell */
.premium-card {
  /* Outer gradient shell */
  background: linear-gradient(135deg, rgba(212,0,106,0.3), rgba(11,29,110,0.3));
  padding: 1px;
  border-radius: 12px;
  /* Inner surface */
  > .inner { background: var(--color-bg-mid); border-radius: 11px; }
}
```

#### Border Radius

```css
--radius-sm:   4px;
--radius-md:   8px;
--radius-lg:   12px;
--radius-xl:   20px;
--radius-pill: 9999px;
--radius-none: 0px;  /* used for editorial/Bebas Neue contexts */
```

---

## 3. Tech Stack

### 3.1 Core Framework

| Layer | Choice | Notes |
|---|---|---|
| **UI Framework** | React 19 + Vite | Latest stable; concurrent features |
| **Language** | TypeScript | Strict mode — zero `any` |
| **Styling** | Tailwind CSS v4 | CSS-first config; custom design tokens wired in |
| **Routing** | React Router v7 | File-based routing via Vite plugin |
| **Server State** | TanStack Query v5 | Caching, pagination, optimistic updates |
| **Client State** | Zustand | Auth store, cart store, UI store |
| **HTTP Client** | Axios | Interceptors for token refresh |
| **Forms** | React Hook Form + Zod | Validated forms |
| **Validation** | Zod | Env vars + form schemas |

### 3.2 3D & Animation Stack

| Layer | Choice | Notes |
|---|---|---|
| **3D Engine** | Three.js | Core rendering |
| **React 3D** | React Three Fiber (R3F) | Declarative Three.js |
| **3D Helpers** | @react-three/drei | Environment, lights, loaders, shaders |
| **Post-Processing** | @react-three/postprocessing | Bloom, chromatic aberration, vignette |
| **Scroll Rig** | @14islands/r3f-scroll-rig | Syncs R3F with page scroll |
| **Scroll Smooth** | Lenis | Smooth scroll (replaces native scroll) |
| **GSAP** | gsap + ScrollTrigger + SplitText | Text animations, scroll-driven motion |
| **UI Motion** | Framer Motion | Component enter/exit, layout animation |
| **GLSL Shaders** | Raw GLSL via Three.js ShaderMaterial | Custom particle fields, distortion |
| **Spline** | @splinetool/react-spline | Embed pre-made 3D scenes |

### 3.3 E-Commerce Specific

| Layer | Choice | Notes |
|---|---|---|
| **Payments** | Razorpay JS SDK | CDN loaded at checkout, server-side order creation |
| **Image CDN** | Cloudinary React SDK | Responsive images, transformations |
| **HTML Sanitize** | DOMPurify | All user-generated content |

### 3.4 Dev & Build

| Tool | Purpose |
|---|---|
| ESLint + Prettier | Code quality |
| Vitest | Unit tests |
| Playwright | E2E tests |
| GitHub Actions | CI |
| Vercel | Deployment + preview URLs |

---

## 4. Repository Structure

```
frontend/
├── public/
│   ├── favicon.ico
│   ├── og-image.jpg           # 1200×630 OG image
│   ├── robots.txt
│   └── fonts/                 # Self-hosted font files
├── src/
│   ├── main.tsx               # Entry — Lenis, QueryClient, Router
│   ├── App.tsx                # Route tree + global providers
│   ├── env.ts                 # Zod-validated VITE_* env vars
│   ├── routes/
│   │   ├── index.tsx          # Route definitions
│   │   ├── (public)/
│   │   │   ├── Home.tsx
│   │   │   ├── ProductListing.tsx
│   │   │   ├── ProductDetail.tsx
│   │   │   ├── CategoryPage.tsx
│   │   │   ├── Search.tsx
│   │   │   ├── About.tsx
│   │   │   └── Contact.tsx
│   │   ├── (auth)/
│   │   │   ├── Login.tsx
│   │   │   └── Register.tsx
│   │   ├── (protected)/
│   │   │   ├── Cart.tsx
│   │   │   ├── Checkout.tsx
│   │   │   ├── OrderSuccess.tsx
│   │   │   ├── Profile.tsx
│   │   │   ├── Orders.tsx
│   │   │   └── OrderDetail.tsx
│   │   └── (admin)/
│   │       ├── AdminDashboard.tsx
│   │       ├── AdminProducts.tsx
│   │       ├── AdminOrders.tsx
│   │       ├── AdminCategories.tsx
│   │       └── AdminMedia.tsx
│   ├── components/
│   │   ├── layout/
│   │   │   ├── RootLayout.tsx          # Lenis wrapper + Navbar + Footer
│   │   │   ├── Navbar.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── MobileNav.tsx           # Drawer with gesture
│   │   │   └── PageTransition.tsx      # Framer Motion page exit/enter
│   │   ├── three/
│   │   │   ├── HeroCanvas.tsx          # Home hero 3D scene
│   │   │   ├── ParticleField.tsx       # Global WebGL dot-matrix background
│   │   │   ├── FabricRipple.tsx        # Product page fabric shader
│   │   │   ├── FloatingProduct.tsx     # 3D product model viewer
│   │   │   ├── CategoryOrb.tsx         # Category globe 3D orb
│   │   │   ├── CartPortal.tsx          # 3D cart icon morphing
│   │   │   ├── GoldenThread.tsx        # Connecting line animation (SVG+GSAP)
│   │   │   └── PostProcessing.tsx      # Bloom + vignette wrapper
│   │   ├── ui/
│   │   │   ├── Button.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── GlassCard.tsx
│   │   │   ├── PremiumCard.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Select.tsx
│   │   │   ├── Checkbox.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Drawer.tsx
│   │   │   ├── Toast.tsx
│   │   │   ├── Spinner.tsx
│   │   │   ├── Skeleton.tsx
│   │   │   ├── StarRating.tsx
│   │   │   ├── PriceDisplay.tsx        # Formats paise → ₹ with GST breakdown
│   │   │   ├── SizeGuide.tsx
│   │   │   └── ErrorBoundary.tsx
│   │   ├── product/
│   │   │   ├── ProductCard.tsx
│   │   │   ├── ProductGrid.tsx
│   │   │   ├── ProductFilters.tsx
│   │   │   ├── ProductVariantSelector.tsx
│   │   │   ├── ProductImageGallery.tsx
│   │   │   ├── ProductBreadcrumb.tsx
│   │   │   ├── ProductReviews.tsx
│   │   │   └── RelatedProducts.tsx
│   │   ├── cart/
│   │   │   ├── CartDrawer.tsx
│   │   │   ├── CartItem.tsx
│   │   │   └── CartSummary.tsx
│   │   ├── animations/
│   │   │   ├── SplitText.tsx           # GSAP SplitText wrapper
│   │   │   ├── RevealOnScroll.tsx      # ScrollTrigger reveal
│   │   │   ├── MagneticButton.tsx      # Cursor-magnetic hover
│   │   │   ├── TextScramble.tsx        # Scramble → resolve text
│   │   │   ├── CountUp.tsx             # Animated number counter
│   │   │   ├── MarqueeStrip.tsx        # Infinite scroll ticker
│   │   │   └── ParallaxLayer.tsx       # GSAP parallax wrapper
│   │   └── admin/
│   │       ├── AdminSidebar.tsx
│   │       ├── DataTable.tsx
│   │       ├── StatsCard.tsx
│   │       └── MediaUploader.tsx
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useCart.ts
│   │   ├── useProducts.ts
│   │   ├── useScrollProgress.ts
│   │   ├── useLenis.ts
│   │   ├── useMousePosition.ts
│   │   ├── useWindowSize.ts
│   │   ├── useInView.ts
│   │   └── useRazorpay.ts
│   ├── store/
│   │   ├── authStore.ts               # Zustand — token in memory
│   │   ├── cartStore.ts               # Zustand — optimistic cart
│   │   └── uiStore.ts                 # Zustand — drawer, modal, theme
│   ├── api/
│   │   ├── client.ts                  # Axios instance + interceptors
│   │   ├── auth.api.ts
│   │   ├── products.api.ts
│   │   ├── categories.api.ts
│   │   ├── cart.api.ts
│   │   ├── orders.api.ts
│   │   ├── users.api.ts
│   │   └── admin.api.ts
│   ├── lib/
│   │   ├── queryClient.ts             # TanStack Query config
│   │   ├── lenis.ts                   # Lenis singleton
│   │   ├── gsap.ts                    # GSAP plugin registration
│   │   ├── razorpay.ts                # Razorpay loader + helpers
│   │   └── formatters.ts              # Currency, date, slug formatters
│   ├── shaders/
│   │   ├── particleField.vert.glsl
│   │   ├── particleField.frag.glsl
│   │   ├── fabricRipple.vert.glsl
│   │   ├── fabricRipple.frag.glsl
│   │   ├── heroNoise.vert.glsl
│   │   └── heroNoise.frag.glsl
│   ├── types/
│   │   ├── api.ts                     # API response shapes
│   │   ├── product.ts
│   │   ├── cart.ts
│   │   ├── order.ts
│   │   └── user.ts
│   └── assets/
│       ├── logo.svg
│       ├── logo-white.svg
│       └── images/
├── index.html
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── .env.example
├── .gitignore
└── README.md
```

---

## 5. Environment Variables

```bash
# .env.example

# API
VITE_API_BASE_URL=https://api.quickxkart.com/api/v1

# Razorpay
VITE_RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxxxxxxxx

# Cloudinary
VITE_CLOUDINARY_CLOUD_NAME=quickxkart

# Sentry (optional)
VITE_SENTRY_DSN=https://xxxxxxx@sentry.io/xxxxxxx

# Feature Flags
VITE_ENABLE_3D=true
VITE_ENABLE_ANALYTICS=true
```

**Validate with Zod at startup in `src/env.ts`:**

```typescript
import { z } from 'zod';
const envSchema = z.object({
  VITE_API_BASE_URL: z.string().url(),
  VITE_RAZORPAY_KEY_ID: z.string().min(1),
  VITE_CLOUDINARY_CLOUD_NAME: z.string().min(1),
  VITE_SENTRY_DSN: z.string().url().optional(),
  VITE_ENABLE_3D: z.string().transform(v => v === 'true').default('true'),
});
export const env = envSchema.parse(import.meta.env);
```

---

## 6. Global Architecture

### 6.1 Entry Point (`main.tsx`)

```
LenisProvider (smooth scroll)
  └── QueryClientProvider (TanStack Query)
       └── BrowserRouter
            └── App
                 └── RootLayout
                      ├── ParticleField (global WebGL background — canvas z-index: -1)
                      ├── CustomCursor
                      ├── Navbar
                      ├── PageTransition
                      │    └── <Routes />
                      ├── CartDrawer
                      └── Footer
```

### 6.2 Auth Store (Zustand — `authStore.ts`)

```typescript
interface AuthState {
  accessToken: string | null;          // In memory only — never localStorage
  user: User | null;
  isAuthenticated: boolean;
  setTokens: (accessToken: string) => void;
  setUser: (user: User) => void;
  logout: () => void;
}
```

### 6.3 Axios Interceptors (`api/client.ts`)

- Attach `Authorization: Bearer <accessToken>` from memory store
- On 401 → call `/auth/refresh` using a separate `refreshClient` (no interceptor)
- Rotate access token in memory store
- Retry original request once
- On second 401 → call `logout()` → redirect to `/login`

### 6.4 Cart Store (Zustand — `cartStore.ts`)

```typescript
interface CartState {
  items: CartItem[];           // Optimistic local cache
  isOpen: boolean;
  totalItems: number;
  totalAmount: number;         // In paise — format at render time
  openCart: () => void;
  closeCart: () => void;
  syncFromServer: (serverCart: CartResponse) => void;
}
```

Cart is synced from server on mount (if authenticated). Optimistic updates applied locally, then confirmed by TanStack Query mutation.

---

## 7. Page Specifications

> For each page: Layout → 3D/WebGL → GSAP/Scroll animations → API calls → Mobile behavior

---

### 7.1 HOME PAGE (`/`)

#### 7.1.1 Layout Structure

```
<HomePage>
  ├── HeroSection              ← Full viewport (100svh)
  ├── MarqueeStrip             ← Brand ticker (infinite scroll)
  ├── FeaturedCollections      ← 3-column editorial grid
  ├── CategoryShowcase         ← 3D orb navigation
  ├── NewArrivals              ← Horizontal scroll product strip
  ├── TrustBadges              ← Animated stats (CountUp)
  ├── FeaturedProducts         ← Masonry product grid
  ├── BrandStory               ← Full-width immersive section
  └── Newsletter               ← Email capture with particle burst
```

#### 7.1.2 Hero Section — FULL SPEC

**Visual:** Full-viewport dark section with WebGL canvas behind glass-morphic content panel.

**WebGL (HeroCanvas.tsx):**
- Three.js scene with `OrthographicCamera` and `ShaderMaterial`
- Animated noise-based particle field: 15,000 dot particles
- Color: Navy (#0B1D6E) base with Magenta (#D4006A) hot-spots that pulse
- Vertex shader: position each particle using simplex noise + time uniform
- Fragment shader: radial gradient per particle, depth-fade based on z
- Mouse interaction: subtle drift — pointer moves particles max 30px from original position
- Wave motion: sinusoidal z-displacement with 8-second cycle
- DOM fallback: `<noscript>` static gradient image

**Canvas setup:**
```glsl
/* heroNoise.vert.glsl */
uniform float u_time;
uniform vec2 u_mouse;
attribute float a_size;
attribute vec3 a_color;
varying vec3 v_color;
varying float v_alpha;

/* simplex noise + wave deformation applied to position */
/* mouse parallax: offset xy by (u_mouse - 0.5) * 30.0 */
```

**Content Panel (glass):**
```
[Tagline badge]: "🇮🇳 MADE IN INDIA • SHIPPED ACROSS INDIA"
[Hero headline — Bebas Neue, hero size]:
  "WEAR THE
   STATEMENT"
[Sub-copy — DM Sans, 18px, muted]:
  "100,000+ styles. Indian craft. Global edge."
[CTA row]:
  [Button: "Shop Now" — magenta fill]
  [Button: "Explore Collections" — ghost]
[Scroll indicator]: Animated chevron pulsing downward
```

**GSAP Entry Sequence (timeline, starts on page load):**
1. `t=0` — Hero canvas fades in (alpha 0→1, 1200ms, ease)
2. `t=0.3` — Tagline badge slides up + fades (y: 20→0, opacity: 0→1, 400ms)
3. `t=0.6` — Hero headline: SplitText per character, stagger 0.025s, y: 60→0, opacity 0→1
4. `t=1.2` — Sub-copy fades in (opacity 0→1, 600ms)
5. `t=1.5` — CTA buttons slide up staggered (y: 30→0, 300ms each, 100ms stagger)
6. `t=1.8` — Scroll indicator bounces in

**ScrollTrigger — Hero Exit:**
- As user scrolls past hero: canvas particles scatter (scale up + fade, staggered)
- Hero content pins for first 100px of scroll, then parallax-exits upward

#### 7.1.3 Marquee Strip

- Dark bar with gold (#C8963E) text
- Infinite horizontal scroll (CSS animation, `animation-play-state: paused` on hover)
- Content: "FREE SHIPPING ABOVE ₹999 • COD AVAILABLE • 100K+ STYLES • EASY RETURNS • ETHNIC WEAR • WESTERN FUSION •"
- Font: DM Mono, label size, letter-spacing 0.15em, uppercase

#### 7.1.4 Featured Collections Section

**Layout:** 3-column asymmetric grid (CSS Grid: `2fr 1fr 1fr`, gap 2px — editorial)

**Animation (ScrollTrigger):**
- Cards reveal staggered from bottom (y: 80→0, opacity 0→1) as section enters viewport
- Each card: hover → scale 1.03, slight tilt (rotateY: 3deg), image zoom 1.08
- Gradient overlay on card darkens 0→0.6 on hover, revealing "Shop Now" CTA

**Card data source:** `/api/v1/products?isFeatured=true&limit=3`

#### 7.1.5 Category Showcase — 3D Orbs

**Visual:** 6 category orbs floating in 3D space (R3F scene, 600px height)

**Three.js (CategoryOrb.tsx per orb):**
```
Geometry:    SphereGeometry(1.5, 64, 64)
Material:    MeshStandardMaterial + category texture (Cloudinary image mapped)
Environment: HDR environment map (warm Indian festival look)
Animation:   Each orb rotates slowly on Y-axis, gentle Y-float (sin wave, unique phase per orb)
Interaction: Hover → orb expands to scale 1.2, emits point light, camera dolly zoom
             Click → page navigation to /category/:slug with orb "fly-into-screen" exit
Post FX:     Bloom on emissive material for glow effect
```

**Category labels:** Float below each orb via HTML overlay (R3F `<Html>` component)

**Data source:** `/api/v1/categories` → first 6 parent categories

#### 7.1.6 New Arrivals — Horizontal Scroll Strip

- Horizontal scroll container (Lenis horizontal scroll section)
- 8 product cards scrolled horizontally as user scrolls vertically (pinned section)
- Pin container height: `200vh` (creates horizontal travel distance)
- Cards: 320px wide each, gap 24px
- ScrollTrigger: `horizontal: true`, `scrub: 1.2`

**Data source:** `/api/v1/products?sort=createdAt:desc&limit=8`

#### 7.1.7 Trust Badges (Animated Stats)

**4 stats with CountUp animation (triggers when section enters viewport):**
- `100,000+` Products
- `50,000+` Happy Customers  
- `₹999` Free Shipping Threshold
- `7 Days` Easy Returns

**Layout:** 4-column flex, gold dividers, glass card background

#### 7.1.8 Brand Story Section

- Full-width, `100vh`, dark bg with WebGL particle field (same shader, smaller density)
- Left: Bebas Neue vertical typographic treatment — "AUTHENTIC · AFFORDABLE · AMAZING"
- Right: Editorial image grid (3 images, CSS grid mosaic, stagger reveal)
- Parallax: Images move at different rates (0.2x, 0.5x, 0.8x) on scroll

#### 7.1.9 Newsletter Section

- Email input + "Subscribe" button
- On submit: success → particle burst from button (Three.js sprite burst, 200 particles in 0.5s)
- Connects to backend (future email service endpoint — placeholder API call for now)

---

### 7.2 PRODUCT LISTING PAGE (`/products`, `/category/:slug`)

#### 7.2.1 Layout

```
<ProductListingPage>
  ├── CategoryHero          ← Short hero with category image + name (parallax)
  ├── BreadcrumbNav
  ├── <main className="grid grid-cols-[260px_1fr]">
  │    ├── FilterSidebar     ← Sticky left panel
  │    └── ProductArea
  │         ├── SortToolbar
  │         ├── ActiveFilters (chip tags)
  │         └── ProductGrid  ← Responsive: 4 col → 2 col → 1 col
  └── Pagination / LoadMore
```

#### 7.2.2 Filter Sidebar (ProductFilters.tsx)

**Filters (map to backend query params):**
- **Category** (tree — collapsible, `/api/v1/categories`)
- **Price Range** (dual-range slider, min/max → `minPrice`, `maxPrice` in paise)
- **Size** (checkbox grid: XS, S, M, L, XL, XXL, custom Indian sizes)
- **Color** (visual swatch grid — colored circles)
- **Sort** (dropdown: Newest, Price ↑, Price ↓, Popularity)

**Mobile:** Sidebar collapses into bottom sheet drawer (Framer Motion `AnimatePresence`)

**URL Sync:** All filter state synced to URL search params via `useSearchParams`

#### 7.2.3 Product Grid

**ProductCard.tsx — Full Spec:**
```
<article className="group relative overflow-hidden rounded-lg">
  <!-- Image container -->
  <div className="relative overflow-hidden aspect-[3/4]">
    <img ... className="group-hover:scale-108 transition-transform duration-700" />
    <!-- Cloudinary: auto format, quality auto, width 400 -->
    <div className="absolute inset-0 bg-gradient-to-t from-bg-deep/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    <WishlistButton className="absolute top-3 right-3" />
    <!-- Quick View trigger -->
    <button className="absolute bottom-4 left-1/2 -translate-x-1/2 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
      Quick View
    </button>
    <!-- New/Sale badges -->
  </div>
  <!-- Info -->
  <div className="p-3">
    <p className="text-muted text-label">{category.name}</p>
    <h3 className="text-editorial font-editorial">{product.name}</h3>
    <PriceDisplay paise={variant.price} gstRate={product.gstRate} />
  </div>
</article>
```

**Grid Animation (ScrollTrigger + Framer Motion):**
- Cards stagger-reveal (y: 60→0, opacity 0→1) as they enter viewport
- `stagger: 0.08s` per card
- `duration: 0.6s`, `ease: [0.25, 0.1, 0.25, 1]`

**API call:** `GET /api/v1/products?page=1&limit=20&{filters}`  
TanStack Query with `keepPreviousData: true` (no layout shift on filter change)

#### 7.2.4 Quick View Modal

- Framer Motion `AnimatePresence` scale + fade
- Condensed product detail: gallery, variant selector, Add to Cart
- Backdrop: `backdrop-blur-sm` with magenta tint

---

### 7.3 PRODUCT DETAIL PAGE (`/products/:slug`)

#### 7.3.1 Layout

```
<ProductDetailPage>
  ├── BreadcrumbNav
  ├── <main className="grid grid-cols-[1fr_480px] gap-12">
  │    ├── LeftPanel
  │    │    ├── ProductImageGallery   ← Main + thumbnail strip
  │    │    └── FabricRipple3D       ← Interactive shader on hover
  │    └── RightPanel
  │         ├── ProductBreadcrumb
  │         ├── ProductName          ← Playfair Display, h1
  │         ├── StarRating + review count
  │         ├── PriceDisplay         ← MRP, sale price, GST inclusive note
  │         ├── ProductVariantSelector ← Size + Color pickers
  │         ├── QuantitySelector
  │         ├── CTARow               ← "Add to Cart" + "Buy Now"
  │         ├── SizeGuide link
  │         ├── TrustBadges          ← Icons: COD, Easy Return, Secure
  │         ├── ProductDescription   ← Expandable accordion
  │         └── ShareButtons
  ├── ReviewsSection
  └── RelatedProducts               ← Horizontal scroll strip
```

#### 7.3.2 FabricRipple3D (Unique Differentiator)

**Concept:** When user hovers over the product image, a 3D fabric-ripple WebGL shader activates on a plane behind the image, simulating cloth wave physics.

```glsl
/* fabricRipple.vert.glsl */
uniform float u_time;
uniform vec2 u_mouse;
varying vec2 v_uv;

/* Cloth wave: z-displacement = A * sin(distance(uv, u_mouse) * frequency - u_time * speed) */
/* A falls off with distance from mouse (radial damping) */
```

**Setup:**
- R3F `<Canvas>` overlaid exactly on image area (absolute position, pointer-events: none after click)
- PlaneGeometry (1, 1, 64, 64) — subdivided for vertex displacement
- Texture: product primary image (Cloudinary URL → Three.js TextureLoader)
- Mouse position passed as uniform, updated on `onPointerMove` of image container
- On mobile: auto-animate with slow circular mouse simulation

#### 7.3.3 Image Gallery

- Main large image (aspect 3:4) with Cloudinary responsive image
- Thumbnail row below (5 thumbs, 72×96px)
- Pinch-to-zoom on mobile (react-medium-image-zoom or custom)
- Framer Motion `AnimatePresence` cross-fade on thumbnail click

#### 7.3.4 Variant Selector

- **Color swatches:** Circular color chips (32px), border on selected
- **Size grid:** Rectangular chips (DM Mono label), disabled state for out-of-stock
- On variant change: price/image update with smooth cross-fade (Framer Motion layout animation)

#### 7.3.5 Add to Cart Flow

1. User clicks "Add to Cart"
2. `POST /api/v1/cart` (TanStack Mutation)
3. Optimistic update: cart count increments, CartDrawer opens with new item
4. 3D cart icon in Navbar: morphing animation (GSAP timeline: icon bounces, particle burst)
5. Toast notification (bottom-right, slide-in)

**API calls:**
- `GET /api/v1/products/:slug` — product + variants + primary image
- `GET /api/v1/products/:slug/related` (or `/api/v1/products?categoryId=X&limit=6`)

---

### 7.4 CART PAGE + CART DRAWER

#### 7.4.1 Cart Drawer (CartDrawer.tsx)

- Right-side drawer, 420px wide, Framer Motion `x: "100%"→"0%"` slide
- Backdrop: dark overlay with `onClick` closes
- **Contents:**
  - CartItem list (image, name, variant, qty controls, remove)
  - Price summary: subtotal, GST breakdown, shipping info
  - "Proceed to Checkout" CTA (disabled if not authenticated → redirect to Login)
- **Sync:** `GET /api/v1/cart` on drawer open

#### 7.4.2 Cart Page (`/cart`) — Full Page Version

- Same content as drawer but full-page layout
- Left: cart items | Right: sticky order summary panel
- Empty state: 3D illustration (floating shopping bag, Three.js or Spline)

---

### 7.5 CHECKOUT PAGE (`/checkout`) — Protected

#### 7.5.1 Flow

```
Step 1: Address Selection / Entry
Step 2: Order Review
Step 3: Payment (Razorpay)
Step 4: Success → /order-success/:orderId
```

**Multi-step implemented as single-page accordion (Framer Motion `AnimatePresence`)** — no page navigation between steps.

#### 7.5.2 Address Step

- List user's saved addresses (`GET /api/v1/users/me/addresses`)
- Select existing or add new (modal form with Zod validation)
- Fields: name, phone, pincode, city, state, addressLine1, addressLine2

#### 7.5.3 Razorpay Integration

```typescript
// useRazorpay.ts
async function initiatePayment(orderId: string, amount: number) {
  // 1. Load Razorpay JS SDK (dynamic script inject — never bundle)
  await loadRazorpayScript();

  // 2. Server already created Razorpay order via POST /api/v1/orders
  //    Response includes razorpay_order_id

  const options: RazorpayOptions = {
    key: env.VITE_RAZORPAY_KEY_ID,
    amount,                            // In paise (from server)
    currency: 'INR',
    name: 'QuickXKart',
    description: `Order ${orderId}`,
    order_id: razorpayOrderId,         // From server
    handler: async (response) => {
      // Verify payment server-side
      await axios.post('/api/v1/orders/:id/verify-payment', response);
      navigate(`/order-success/${orderId}`);
    },
    prefill: { name: user.name, email: user.email, contact: user.phone },
    theme: { color: '#D4006A' },
  };
  const rzp = new window.Razorpay(options);
  rzp.open();
}
```

#### 7.5.4 Order Summary

- Product list (name, variant, qty, price)
- GST line items (server-calculated — display only)
- Shipping (free above ₹999, else ₹49)
- Grand Total

---

### 7.6 ORDER SUCCESS PAGE (`/order-success/:orderId`)

**Visual:** Full-page celebration — three.js confetti burst (500 colored particles in brand colors), followed by order detail card.

**Data:** `GET /api/v1/orders/:id`

**Content:**
- "Order Placed! 🎉" — Bebas Neue hero text (animated character-by-character)
- Order ID, expected delivery date
- Items summary
- Track Order CTA + Continue Shopping CTA

---

### 7.7 PROFILE & ORDERS (`/profile`, `/orders`, `/orders/:id`) — Protected

**Profile page sections:**
- Personal info (name, email, phone) — editable via `PATCH /api/v1/users/me`
- Address book — add/edit/delete via `/me/addresses`
- Order history list (paginated, `GET /api/v1/orders`)

**Order Detail:**
- Status timeline (PENDING → CONFIRMED → SHIPPED → DELIVERED) — animated step indicator
- Items list with images
- Price breakdown
- Cancel button (if PENDING/CONFIRMED) → `PATCH /api/v1/orders/:id/cancel`

---

### 7.8 AUTH PAGES (`/login`, `/register`)

**Visual design:**
- Split screen: Left = WebGL particle field with brand typography | Right = Form panel (glass card)
- Matches Auralis design system (Geist → DM Sans, warm palette adapted for brand)

**Login Form:**
- Email + Password
- "Remember me" (controls refresh cookie lifespan — handled by backend)
- Forgot Password link (placeholder for now)
- `POST /api/v1/auth/login` → store access token in Zustand

**Register Form:**
- Name, Email, Password, Confirm Password
- Zod schema: email valid, password ≥ 8 chars, passwords match
- `POST /api/v1/auth/register`
- On success → auto-login + redirect to home

**GSAP animation:** Form fields stagger-reveal on mount (y: 20→0, opacity 0→1, 0.05s stagger)

---

### 7.9 SEARCH PAGE (`/search?q=`)

- Search input (auto-focus on page load, GSAP scale-in animation)
- Instant results as user types (300ms debounce → `GET /api/v1/products/search?q=`)
- Results grid (same ProductCard component)
- No results state: animated "Nothing found" with Spline 3D element
- Search suggestions (last 5 searches — stored in sessionStorage, DOMPurify sanitized on display)

---

### 7.10 ADMIN DASHBOARD (`/admin/*`) — ADMIN role only

**Guard:** `roleGuard.ts` equivalent on frontend — check `user.role === 'ADMIN'` from auth store. Redirect to `/403` if not admin.

**Sidebar navigation:**
- Dashboard overview
- Products (CRUD)
- Categories (CRUD)
- Orders (list + status updates)
- Media (upload/delete)
- Low Stock Alerts

**AdminDashboard Overview widgets (StatsCard):**
- Total Orders today / this week
- Revenue (paise → ₹ formatted)
- Low stock alerts (`GET /api/v1/admin/products/low-stock`)
- Recent orders table

**Design:** Lighter theme variant — `--color-bg-light` sections, dark sidebar, minimal 3D effects (performance-conscious admin)

---

## 8. Component Specifications

### 8.1 Navbar (Navbar.tsx)

```
<nav className="fixed top-0 z-50 w-full">
  <!-- Initial state: transparent with blur -->
  <!-- Scrolled state (ScrollTrigger > 80px): bg-bg-deep/95 + border-b glass -->
  <!-- GSAP: scrolled state transition 300ms ease -->

  [Logo SVG]          [NavLinks: Women | Men | Kids | Ethnic | Western | Sale]
                      [SearchIcon] [WishlistIcon] [CartIcon + badge] [UserMenu]
</nav>
```

**NavLink hover:** Magenta underline draws from left (scaleX: 0→1, transform-origin: left, 200ms)

**Cart Icon:** Morphing 3D icon (CartPortal.tsx — Three.js `<Canvas>` 48×48px, icon geometry that bounces on add)

**Mobile Nav:** Full-screen drawer, Framer Motion `AnimatePresence`, nav items stagger-reveal

### 8.2 Button (Button.tsx)

```typescript
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'ghost' | 'gold' | 'danger';
  size: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}
```

**Primary:** `bg-brand-magenta hover:bg-brand-magenta-lt text-white` + MagneticButton wrapper  
**Secondary:** `border border-brand-magenta text-brand-magenta hover:bg-brand-magenta/10`  
**Ghost:** `text-text-secondary hover:text-white`  
**Gold:** `bg-gradient-gold text-bg-deep font-label font-semibold`

**MagneticButton effect:** On hover, button follows cursor up to 20px (GSAP `xPercent`, `yPercent` on `mousemove`, reset to 0 on `mouseleave`)

### 8.3 PriceDisplay (PriceDisplay.tsx)

```typescript
// Converts paise to ₹ with proper formatting
interface PriceDisplayProps {
  paise: number;          // Price in paise (from API)
  gstRate: number;        // 0.05 or 0.12
  showGstNote?: boolean;  // "(incl. 5% GST)"
  originalPaise?: number; // For showing MRP strikethrough
}

function formatINR(paise: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(paise / 100);
}
```

### 8.4 CustomCursor

- Default: Small dot (8px, brand-magenta)
- Hover interactive elements: Expands to ring (32px, border only, mix-blend-mode: difference)
- Hover product images: "VIEW" text cursor (custom element, DM Mono)
- Hover links: Scale 1.5
- Click: Quick scale-down flash
- Follows mouse via GSAP `quickTo` (performance-optimized)
- Hidden on touch devices (`@media (pointer: coarse)`)

### 8.5 PageTransition (PageTransition.tsx)

- On route exit: Full-screen magenta curtain slides in from bottom (GSAP `y: 100%→0%`, 400ms)
- On route enter: Curtain slides out to top (GSAP `y: 0%→-100%`, 400ms, after 200ms delay)
- Logo mark appears on curtain during transition

### 8.6 Skeleton Loading

```tsx
// Matches exact card dimensions — no layout shift
<ProductCardSkeleton /> // Pulse animation, same aspect ratio as ProductCard
<ProductGridSkeleton count={20} /> // 4-column grid of skeletons
```

---

## 9. 3D & WebGL Full Specifications

### 9.1 Global Particle Field (ParticleField.tsx)

**Present on all pages — canvas fixed at z-index: -1, full viewport**

```typescript
// Particle system
const PARTICLE_COUNT = 8000;     // Desktop
const PARTICLE_COUNT_MOBILE = 3000; // Reduce for performance

// Geometry: Points with BufferGeometry
// Each point:  position (x,y,z random in [-1,1]), size (random 1-3), color (navy or magenta, 90/10 split)

// ShaderMaterial uniforms:
//   u_time: float (clock.elapsedTime)
//   u_mouse: vec2 (normalized mouse position)
//   u_scrollY: float (window.scrollY / window.innerHeight)

// Vertex shader: slow sinusoidal drift + scroll-based z-drift
// Fragment shader: circular point with soft edge (distance-based alpha)
// Animation: 0.5 rotations/minute on Y axis, 0.2 on X axis
```

**Color scheme:** Navy particles with sparse magenta sparks, occasional gold flicker

### 9.2 Hero Canvas (HeroCanvas.tsx)

**Scene:** `OrthographicCamera(-1, 1, 1, -1)`, PlaneGeometry covering full viewport

**Shader:** Noise-based gradient animation with magenta/navy color bands  
- `u_time`, `u_resolution`, `u_mouse` uniforms
- Simplex noise in fragment shader generates flowing color bands
- Warm amber (#C8963E) hot-spots pulse with sin wave
- Overall motion: slow horizontal drift, 12-second cycle

**Post-processing (PostProcessing.tsx):**
```typescript
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';

<EffectComposer>
  <Bloom intensity={0.4} luminanceThreshold={0.8} luminanceSmoothing={0.9} />
  <Vignette eskil={false} offset={0.3} darkness={0.8} />
</EffectComposer>
```

### 9.3 Category Orbs (CategoryOrb.tsx)

```typescript
// Per orb:
<mesh
  ref={meshRef}
  onPointerOver={() => setHovered(true)}
  onPointerOut={() => setHovered(false)}
  onClick={() => navigate(`/category/${slug}`)}
>
  <sphereGeometry args={[1.5, 64, 64]} />
  <meshStandardMaterial
    map={categoryTexture}       // Cloudinary image
    roughness={0.3}
    metalness={0.7}
    envMapIntensity={1.2}
  />
</mesh>

// Float animation: useFrame — mesh.position.y = sin(time + phaseOffset) * 0.15
// Hover: spring animation to scale 1.25, pointLight intensity 1→3
// R3F useSpring from @react-spring/three for smooth transitions
```

**Environment:** `<Environment preset="sunset" />` for warm Indian ambiance

**Lighting:**
```typescript
<ambientLight intensity={0.3} />
<directionalLight position={[5, 5, 5]} intensity={0.8} color="#FBBF24" />
<pointLight position={[-5, 3, -2]} intensity={0.4} color="#D4006A" />
<pointLight position={[5, -3, 2]} intensity={0.3} color="#0B1D6E" />
```

### 9.4 FabricRipple Shader (Product Page)

```glsl
/* fabricRipple.vert.glsl */
uniform float u_time;
uniform vec2 u_mouse;     // Normalized [0,1]
uniform float u_strength; // 0.0 on idle, 1.0 on hover (animated)
varying vec2 v_uv;

void main() {
  v_uv = uv;
  vec3 pos = position;

  // Distance from mouse to current vertex
  vec2 toMouse = uv - u_mouse;
  float dist = length(toMouse);

  // Ripple displacement
  float wave = sin(dist * 12.0 - u_time * 4.0) * exp(-dist * 3.0);
  pos.z += wave * 0.08 * u_strength;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}

/* fabricRipple.frag.glsl */
uniform sampler2D u_texture;
varying vec2 v_uv;

void main() {
  gl_FragColor = texture2D(u_texture, v_uv);
}
```

### 9.5 Order Success Confetti

```typescript
// 3D confetti burst using Three.js Points
// Spawn 500 particles at center screen
// Each particle: random velocity (spherical), random color (brand palette), random rotation
// Physics: gravity applied each frame, fade alpha over 3 seconds
// useFrame: update positions, remove when alpha = 0
// Cleanup: dispose geometry + material after animation complete
```

### 9.6 Performance Strategy for 3D

| Context | Strategy |
|---|---|
| All canvases | `dpr={[1, 2]}` on `<Canvas>` — max 2x pixel ratio |
| Particle counts | Halved on mobile (`window.innerWidth < 768`) |
| `VITE_ENABLE_3D=false` | All canvases replaced by static images (env flag) |
| `prefers-reduced-motion` | Disable all GSAP + Three.js animations, show static |
| Category orbs | Lazy-loaded (React Suspense + dynamic import) |
| Fiber loop | `frameloop="demand"` where possible (only renders on state change) |

---

## 10. Animation & Motion System

### 10.1 GSAP Global Setup (`lib/gsap.ts`)

```typescript
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import SplitText from 'gsap/SplitText';
import Flip from 'gsap/Flip';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip);

// Sync GSAP ScrollTrigger with Lenis
lenisInstance.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenisInstance.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
```

### 10.2 Lenis Setup (`lib/lenis.ts`)

```typescript
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  direction: 'vertical',
  gestureDirection: 'vertical',
  smooth: true,
  mouseMultiplier: 1,
  smoothTouch: false,     // Native on mobile (performance)
  touchMultiplier: 2,
});
```

### 10.3 SplitText Patterns

```typescript
// Pattern 1: Hero headline — characters
const tl = gsap.timeline();
const split = new SplitText(heroHeadlineRef.current, { type: 'chars,words' });
tl.from(split.chars, {
  y: 80, opacity: 0, rotationX: -90,
  stagger: 0.02, duration: 0.8,
  ease: 'back.out(1.7)',
});

// Pattern 2: Section headings — lines
const split = new SplitText(headingRef.current, { type: 'lines' });
ScrollTrigger.create({
  trigger: headingRef.current,
  start: 'top 80%',
  onEnter: () => gsap.from(split.lines, {
    y: 40, opacity: 0, stagger: 0.15, duration: 0.7, ease: 'power3.out',
  }),
});

// Pattern 3: TextScramble on Navbar hover items
// Characters scramble through random chars → resolve to final text (100ms per char)
```

### 10.4 ScrollTrigger Patterns

```typescript
// Reveal on scroll — universal utility
function revealOnScroll(elements: Element[], options = {}) {
  gsap.from(elements, {
    y: 60, opacity: 0,
    stagger: 0.1, duration: 0.8,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: elements[0],
      start: 'top 85%',
      toggleActions: 'play none none none',
    },
    ...options,
  });
}

// Parallax sections
gsap.to(parallaxEl, {
  yPercent: -30,
  ease: 'none',
  scrollTrigger: {
    trigger: section,
    start: 'top bottom',
    end: 'bottom top',
    scrub: true,
  },
});

// Horizontal scroll (New Arrivals)
const cards = gsap.utils.toArray('.new-arrival-card');
const totalWidth = cards.length * (320 + 24);
gsap.to(cards, {
  x: -(totalWidth - window.innerWidth),
  ease: 'none',
  scrollTrigger: {
    trigger: '.new-arrivals-section',
    start: 'top top',
    end: () => `+=${totalWidth}`,
    pin: true,
    scrub: 1.2,
    anticipatePin: 1,
  },
});
```

### 10.5 Framer Motion Patterns

```typescript
// Page enter/exit
const pageVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.3 } },
};

// Stagger container
const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

// Drawer
const drawerVariants = {
  hidden: { x: '100%' },
  visible: { x: 0, transition: { type: 'spring', stiffness: 300, damping: 30 } },
  exit: { x: '100%', transition: { duration: 0.25, ease: 'easeInOut' } },
};

// Layout animation for filter changes
<motion.div layout layoutId={`product-${product.id}`}>

// Modal
const modalVariants = {
  hidden: { scale: 0.92, opacity: 0 },
  visible: { scale: 1, opacity: 1, transition: { type: 'spring', stiffness: 400, damping: 28 } },
};
```

### 10.6 Motion Intensity Levels

| Level | Context | Behavior |
|---|---|---|
| `expressive` | Hero, landing | Full GSAP timelines + WebGL + SplitText |
| `moderate` | Product pages | Scroll reveals + hover effects |
| `minimal` | Auth, checkout | Enter/exit only, no scroll effects |
| `none` | Admin, `prefers-reduced-motion` | No animation |

---

## 11. API Integration Map

### 11.1 Axios Client Setup

```typescript
// api/client.ts
const apiClient = axios.create({
  baseURL: env.VITE_API_BASE_URL,
  withCredentials: true,     // Send HttpOnly refresh cookie
  timeout: 15000,
});

// Request interceptor: attach access token
apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor: refresh on 401
// (Single-flight pattern — prevents duplicate refresh calls)
```

### 11.2 TanStack Query Keys

```typescript
export const queryKeys = {
  products: {
    all: ['products'] as const,
    list: (filters: ProductFilters) => ['products', 'list', filters] as const,
    detail: (slug: string) => ['products', 'detail', slug] as const,
    featured: ['products', 'featured'] as const,
    search: (q: string) => ['products', 'search', q] as const,
  },
  categories: {
    all: ['categories'] as const,
    detail: (slug: string) => ['categories', slug] as const,
  },
  cart: ['cart'] as const,
  orders: {
    list: ['orders'] as const,
    detail: (id: string) => ['orders', id] as const,
  },
  user: {
    me: ['user', 'me'] as const,
    addresses: ['user', 'addresses'] as const,
  },
};
```

### 11.3 Key Query Hooks

```typescript
// Products list with filters
function useProducts(filters: ProductFilters) {
  return useInfiniteQuery({
    queryKey: queryKeys.products.list(filters),
    queryFn: ({ pageParam = 1 }) => productsApi.list({ ...filters, page: pageParam }),
    getNextPageParam: (last) => last.pagination.nextPage,
    staleTime: 2 * 60 * 1000,
  });
}

// Product detail
function useProduct(slug: string) {
  return useQuery({
    queryKey: queryKeys.products.detail(slug),
    queryFn: () => productsApi.getBySlug(slug),
    staleTime: 5 * 60 * 1000,
  });
}

// Cart (authenticated only)
function useCart() {
  const { isAuthenticated } = useAuthStore();
  return useQuery({
    queryKey: queryKeys.cart,
    queryFn: cartApi.getCart,
    enabled: isAuthenticated,
    staleTime: 30 * 1000,
  });
}
```

### 11.4 API Response Shape Standard

Backend always returns:
```typescript
// Success
{ success: true, data: T, message?: string, pagination?: PaginationMeta }

// Error
{ success: false, error: { code: string, message: string, details?: unknown } }
```

Frontend type:
```typescript
interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    nextPage: number | null;
  };
}
```

---

## 12. State Management

### 12.1 Auth Store

```typescript
// store/authStore.ts (Zustand)
interface AuthState {
  accessToken: string | null;    // NEVER in localStorage — memory only
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuth: (token: string, user: User) => void;
  clearAuth: () => void;
}
```

**On app mount:** Call `GET /api/v1/auth/me` using refresh cookie to restore session silently.

### 12.2 Cart Store

```typescript
// store/cartStore.ts (Zustand)
// Optimistic updates — server sync via TanStack Query
interface CartState {
  localCount: number;
  isOpen: boolean;
  pendingItems: string[];   // variantIds being added (loading state)
  openCart: () => void;
  closeCart: () => void;
  incrementLocal: () => void;
  decrementLocal: () => void;
}
```

### 12.3 UI Store

```typescript
// store/uiStore.ts (Zustand)
interface UIState {
  isQuickViewOpen: boolean;
  quickViewProductSlug: string | null;
  isFilterDrawerOpen: boolean;  // Mobile only
  isNavScrolled: boolean;
  activeToasts: Toast[];
  openQuickView: (slug: string) => void;
  closeQuickView: () => void;
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
}
```

---

## 13. Security Implementation

### 13.1 Frontend Security Checklist

```
✓ Access token in memory (Zustand) only — never localStorage or sessionStorage
✓ Single-flight refresh interceptor — Map<Promise> to prevent duplicate refresh
✓ Separate refreshClient without response interceptors (prevent infinite loop)
✓ DOMPurify on all user-generated content before render
✓ URL validation: only http: and https: accepted in any href/src
✓ All forms validated with React Hook Form + Zod before submit
✓ ErrorBoundary at root level + per-route level
✓ RequireAuth HOC on all /cart, /checkout, /orders, /profile, /admin routes
✓ ADMIN role guard on all /admin routes (client-side — server enforces too)
✓ OAuth callback: clear token from URL immediately (history.replaceState)
✓ No console.log of tokens or sensitive data (Vite build strips in production)
✓ npm audit clean — zero high/critical
✓ VITE_* env vars validated with Zod at startup (crash if invalid)
✓ Loading + error states for every async operation
✓ Paginated data — no unbounded fetching
✓ File uploads (if any): validate type + size client-side before sending
✓ XSS: no dangerouslySetInnerHTML except with DOMPurify.sanitize()
✓ Razorpay: loaded via dynamic script (never bundled), key from env only
```

---

## 14. Performance Budget

| Metric | Target | Strategy |
|---|---|---|
| LCP | < 2.5s | Critical CSS inlined, hero image Cloudinary auto-format + priority |
| FID | < 100ms | Code split per route, defer 3D chunks |
| CLS | < 0.1 | Skeleton loaders match exact card dimensions |
| TTI | < 3.5s | No render-blocking scripts, Razorpay loaded on checkout only |
| Bundle (initial) | < 200kB gzip | Three.js + R3F in separate async chunk |
| Images | WebP/AVIF | Cloudinary `f_auto,q_auto,w_400` transformations |
| Fonts | `font-display: swap` | Self-hosted or subset via Google Fonts `&display=swap` |
| 3D chunk | Lazy | Dynamic `import()` on first scroll to 3D section |

### 14.1 Code Splitting Strategy

```typescript
// vite.config.ts — manual chunks
build: {
  rollupOptions: {
    output: {
      manualChunks: {
        'react-vendor': ['react', 'react-dom', 'react-router-dom'],
        'query-vendor': ['@tanstack/react-query', 'zustand', 'axios'],
        'three-vendor': ['three', '@react-three/fiber', '@react-three/drei'],
        'gsap-vendor': ['gsap'],
        'framer-vendor': ['framer-motion'],
        'forms-vendor': ['react-hook-form', 'zod'],
      },
    },
  },
},
```

```typescript
// Lazy load all routes
const Home = lazy(() => import('./routes/Home'));
const ProductListing = lazy(() => import('./routes/ProductListing'));
// etc.

// Lazy load 3D components
const CategoryOrbs = lazy(() => import('./components/three/CategoryOrb'));
const FabricRipple = lazy(() => import('./components/three/FabricRipple'));
```

---

## 15. Responsive & Mobile Design

### 15.1 Breakpoints (Tailwind v4)

```css
@custom-media --sm  (min-width: 640px);
@custom-media --md  (min-width: 768px);
@custom-media --lg  (min-width: 1024px);
@custom-media --xl  (min-width: 1280px);
@custom-media --2xl (min-width: 1536px);
```

### 15.2 Mobile-Specific Behaviors

| Feature | Desktop | Mobile |
|---|---|---|
| Navbar | Horizontal links | Hamburger → full-screen drawer |
| Filter sidebar | Fixed left panel | Bottom sheet drawer |
| Product grid | 4 columns | 2 columns |
| New Arrivals | Horizontal scroll (GSAP-driven) | Native horizontal scroll (`overflow-x: auto`) |
| Category Orbs | Full 3D R3F scene | Simplified 2D card grid (performance) |
| Hero WebGL | 15,000 particles | 3,000 particles |
| Fabric ripple | Mouse-driven | Auto-animate slow circle |
| Custom cursor | Visible | Hidden (`pointer: coarse` media query) |
| Cart | Drawer from right | Full bottom sheet |
| Checkout | Multi-column | Single column |

### 15.3 Mobile 3D Effects (Touch-Friendly)

On mobile, the following 3D effects remain active (they are the wow factor even on phone):
- ParticleField (reduced count, `smoothTouch: false` in Lenis)
- FabricRipple (auto-animated, no pointer needed)
- PageTransition curtain effect
- Order success confetti

The following degrade gracefully to 2D equivalents:
- Category Orbs → CSS card grid with `transform: rotate3d` tilt on touch
- Hero Canvas → Simplified CSS gradient animation with `@keyframes`

---

## 16. Accessibility

```
✓ All interactive elements keyboard-navigable (Tab order logical)
✓ Focus-visible styles (ring: 2px brand-magenta outline)
✓ aria-label on icon-only buttons (cart, wishlist, search)
✓ aria-live="polite" on cart count updates
✓ aria-current="page" on active nav links
✓ role="status" on toast notifications
✓ prefers-reduced-motion: all GSAP animations skipped, Lenis disabled (native scroll)
✓ Color contrast: all text ≥ 4.5:1 on backgrounds (check with brand colors)
✓ Images: meaningful alt text (product name + variant from API)
✓ Form labels always associated (htmlFor / aria-labelledby)
✓ Modal: focus trap, Escape closes, aria-modal="true"
✓ Skeleton loaders: aria-busy="true" on loading containers
```

---

## 17. SEO

```typescript
// Per-page <title> and meta using react-helmet-async

// Home: "QuickXKart — Premium Indian Fashion | Shop Online"
// Category: "{Category Name} — Buy Online | QuickXKart"
// Product: "Buy {Product Name} | {Brand} | QuickXKart"
// Search: "Search Results for '{query}' | QuickXKart"

// OG tags: og:image from product primary image (Cloudinary 1200×630)
// Canonical URLs on all pages
// robots.txt: disallow /admin, /checkout, /cart, /profile
// Sitemap generation: vite-plugin-sitemap for static routes
// Structured data: Product schema (JSON-LD) on product detail pages
```

---

## 18. Deployment (Vercel)

### 18.1 `vercel.json`

```json
{
  "routes": [
    { "handle": "filesystem" },
    { "src": "/(.*)", "dest": "/index.html" }
  ],
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }]
    }
  ]
}
```

### 18.2 Environment Variables (Vercel Dashboard)

Set all `VITE_*` variables in Vercel project settings for Production, Preview, and Development environments.

### 18.3 CI (GitHub Actions)

```yaml
name: Frontend CI
on: [push, pull_request]
jobs:
  ci:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 'lts/*' }
      - run: npm ci
        working-directory: frontend
      - run: npx tsc --noEmit
        working-directory: frontend
      - run: npm run lint
        working-directory: frontend
      - run: npm audit --audit-level=high
        working-directory: frontend
      - run: npm run build
        working-directory: frontend
```

---

## 19. Vite Config (`vite.config.ts`)

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';  // SWC for faster builds
import glsl from 'vite-plugin-glsl';           // Import .glsl files
import path from 'path';

export default defineConfig({
  plugins: [
    react(),
    glsl(),                                     // Enables: import shader from './shader.vert.glsl'
  ],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks: { /* see Section 14.1 */ },
      },
    },
  },
  optimizeDeps: {
    include: ['three', '@react-three/fiber', '@react-three/drei'],
    exclude: ['@react-three/postprocessing'],
  },
});
```

---

## 20. Execution Checklist

> Claude Opus 4.7 — tick off each item as completed

### Foundation
- [ ] `env.ts` — Zod-validated VITE_* env vars (crash on invalid)
- [ ] `vite.config.ts` — SWC plugin, GLSL plugin, path aliases, manual chunks
- [ ] `tailwind.config.ts` — Full design token system wired in
- [ ] `lib/lenis.ts` — Lenis singleton
- [ ] `lib/gsap.ts` — Register ScrollTrigger, SplitText, Flip; Lenis sync
- [ ] `lib/queryClient.ts` — TanStack Query client config
- [ ] `lib/razorpay.ts` — Dynamic loader + type definitions
- [ ] `lib/formatters.ts` — INR formatter (paise → ₹), date, slug

### API Layer
- [ ] `api/client.ts` — Axios instance + single-flight refresh interceptor
- [ ] `api/auth.api.ts` — login, register, refresh, logout, me
- [ ] `api/products.api.ts` — list, search, featured, getBySlug
- [ ] `api/categories.api.ts` — getAll (tree), getBySlug
- [ ] `api/cart.api.ts` — getCart, addItem, updateItem, removeItem, clear
- [ ] `api/orders.api.ts` — placeOrder, listOrders, getOrder, cancelOrder
- [ ] `api/users.api.ts` — getMe, updateMe, addresses CRUD
- [ ] `api/admin.api.ts` — orders management, low-stock

### Store
- [ ] `store/authStore.ts` — token in memory, setAuth, clearAuth
- [ ] `store/cartStore.ts` — optimistic cart state
- [ ] `store/uiStore.ts` — drawers, modals, toasts, scroll state

### Shaders
- [ ] `shaders/particleField.vert.glsl` + `.frag.glsl`
- [ ] `shaders/heroNoise.vert.glsl` + `.frag.glsl`
- [ ] `shaders/fabricRipple.vert.glsl` + `.frag.glsl`

### Global Components
- [ ] `components/layout/RootLayout.tsx` — Lenis + Navbar + Footer wrapper
- [ ] `components/layout/Navbar.tsx` — transparent→scrolled, mobile drawer
- [ ] `components/layout/MobileNav.tsx` — full-screen drawer
- [ ] `components/layout/PageTransition.tsx` — curtain effect
- [ ] `components/layout/Footer.tsx`
- [ ] `components/ui/Button.tsx` — all variants
- [ ] `components/ui/PriceDisplay.tsx` — paise formatter
- [ ] `components/ui/GlassCard.tsx` + `PremiumCard.tsx`
- [ ] `components/ui/Modal.tsx` — focus trap + framer
- [ ] `components/ui/Drawer.tsx` — cart + mobile nav drawer
- [ ] `components/ui/Toast.tsx` — notification system
- [ ] `components/ui/Skeleton.tsx` — all skeleton shapes
- [ ] `components/ui/ErrorBoundary.tsx`
- [ ] `components/animations/SplitText.tsx`
- [ ] `components/animations/MagneticButton.tsx`
- [ ] `components/animations/MarqueeStrip.tsx`
- [ ] `components/animations/RevealOnScroll.tsx`
- [ ] `components/animations/TextScramble.tsx`
- [ ] `components/animations/CountUp.tsx`
- [ ] `CustomCursor.tsx` — GSAP quickTo, hide on touch

### 3D Components
- [ ] `components/three/ParticleField.tsx` — global background
- [ ] `components/three/HeroCanvas.tsx` — noise shader hero
- [ ] `components/three/CategoryOrb.tsx` — per-orb 3D sphere
- [ ] `components/three/FabricRipple.tsx` — product page shader
- [ ] `components/three/PostProcessing.tsx` — bloom + vignette
- [ ] `components/three/CartPortal.tsx` — bouncing cart icon

### Product Components
- [ ] `components/product/ProductCard.tsx` — full spec including hover
- [ ] `components/product/ProductGrid.tsx` — responsive grid + stagger reveal
- [ ] `components/product/ProductFilters.tsx` — sidebar + mobile drawer
- [ ] `components/product/ProductVariantSelector.tsx`
- [ ] `components/product/ProductImageGallery.tsx`
- [ ] `components/product/ProductReviews.tsx`
- [ ] `components/product/RelatedProducts.tsx`

### Cart Components
- [ ] `components/cart/CartDrawer.tsx`
- [ ] `components/cart/CartItem.tsx`
- [ ] `components/cart/CartSummary.tsx`

### Pages
- [ ] `routes/Home.tsx` — All 8 sections with full animation spec
- [ ] `routes/ProductListing.tsx` — Filters + grid + pagination
- [ ] `routes/ProductDetail.tsx` — Gallery + FabricRipple + variant selector
- [ ] `routes/Cart.tsx` — Full page cart
- [ ] `routes/Checkout.tsx` — Multi-step + Razorpay
- [ ] `routes/OrderSuccess.tsx` — Confetti + order summary
- [ ] `routes/Login.tsx` + `Register.tsx` — Split-screen with WebGL
- [ ] `routes/Profile.tsx` + `Orders.tsx` + `OrderDetail.tsx`
- [ ] `routes/Search.tsx` — Debounced live search
- [ ] `routes/CategoryPage.tsx` — Hero + product grid
- [ ] `routes/admin/*.tsx` — All admin pages

### Routing & Guards
- [ ] `routes/index.tsx` — Full route tree with lazy imports
- [ ] `RequireAuth.tsx` — Redirect to /login if not authenticated
- [ ] `RequireAdmin.tsx` — Redirect to /403 if not ADMIN role

### Configuration
- [ ] `App.tsx` — Provider tree in correct order
- [ ] `main.tsx` — Entry point
- [ ] `.env.example` — All VITE_* vars with comments
- [ ] `.gitignore` — node_modules, dist, .env*
- [ ] `tsconfig.json` — strict mode, paths alias
- [ ] `README.md` — Setup, dev, build, env instructions

---

## 21. Gemini Planning Notes

When planning execution order for Claude Opus 4.7, follow this sequence:

1. **Foundation first** — env, vite config, tailwind tokens, lib files
2. **API layer** — axios client + all api modules + query hooks
3. **Stores** — Zustand stores (auth, cart, ui)
4. **Shaders** — GLSL files (referenced by 3D components)
5. **Design system components** — Button, Card, PriceDisplay, Modal, Drawer, Toast, Skeleton
6. **Animation primitives** — SplitText, MagneticButton, MarqueeStrip, RevealOnScroll
7. **3D components** — ParticleField → HeroCanvas → CategoryOrb → FabricRipple
8. **Layout** — RootLayout → Navbar → Footer → PageTransition
9. **Product components** — ProductCard → ProductGrid → ProductFilters → Gallery
10. **Cart components** — CartDrawer → CartItem → CartSummary
11. **Pages in order** — Home → ProductListing → ProductDetail → Cart → Checkout → Auth → Orders → Admin
12. **Routing** — Wire all routes with lazy imports and guards
13. **Optimization pass** — Bundle analysis, image optimization audit, accessibility audit

Each step should be fully working and tested before moving to the next. Claude should commit after each step.

---

*PRD Version: 1.0 | QuickXKart Frontend | Generated for Gemini 3.1 pro (planning) + Claude Opus 4.7 (execution)*
