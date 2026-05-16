# QuickXKart Frontend Execution Plan

> **For:** Claude Opus 4.7 (Builder)
> **Role:** Execution of QuickXKart Frontend PRD

This is your bulletproof, step-by-step execution plan. You must follow this sequentially with zero ambiguity. Each task is atomic and designed to be completed in one session. **Do not deviate from the sequence.** 

When encountering tasks, activate the recommended skills using your internal tools by name to ensure the highest quality output. 

---

## ⚠️ MANDATORY FIRST STEP — Dependency Verification

Before writing `package.json` or installing, **web search** every dependency:
1. `"npm <package-name> latest version 2025"`
2. `"<package-name> CVE security advisory"`
3. Cross-check with `npm show <pkg> version`

**Dependency List (Names Only):**
- `react`, `react-dom`
- `vite`
- `typescript`
- `tailwindcss`
- `@react-three/fiber`
- `@react-three/drei`
- `three`
- `gsap`
- `@studio-freight/lenis` OR `lenis`
- `framer-motion`
- `axios`
- `@tanstack/react-query`
- `react-router-dom`
- `react-hook-form`
- `zod`
- `zustand`
- `dompurify`
- `@types/three`
- `razorpay`
- `msw`

---

## Folder/File Creation Sequence

You must build the codebase in exactly this order (per PRD Section 21):
1. **Foundation first** — env, vite config, tailwind tokens, lib files
2. **API layer** — axios client + all api modules + query hooks
3. **Stores** — Zustand stores (auth, cart, ui)
4. **Shaders** — GLSL files (referenced by 3D components)
5. **Design system components** — UI primitives
6. **Animation primitives** — GSAP wrappers, Framer Motion
7. **3D components** — WebGL/R3F scenes
8. **Layout** — Root layout, nav, footer, transitions
9. **Product components** — Cards, grids, filters
10. **Cart components** — Drawer, item, summary
11. **Pages in order** — Home → Listing → Detail → Cart → Checkout → Auth → Profile/Orders → Admin
12. **Routing** — Wire all routes with lazy imports and guards
13. **Optimization pass** — Bundle, images, a11y

---

## Execution Tasks

### Phase 1: Foundation (Must complete GSAP/Lenis Sync here)

**TASK 01 | Foundation & Config (Local-First)**
- **File path:** `src/env.ts`, `vite.config.ts`, `tailwind.config.ts`, `.env.example`, `tsconfig.json`
- **What to build:** Setup project root config. Wire Tailwind v4 tokens (colors, typography, grid, glass cards) from PRD Section 2. Setup Vite with SWC, GLSL plugin, and path aliases. Build dual-environment Zod validation for `VITE_*` variables — `VITE_API_BASE_URL` must default to `http://localhost:5000/api/v1` (or your specific local backend port) if not provided, while keeping the structure ready for a production URL toggle.
- **Skill to activate:** `frontend-design`, `high-end-visual-design`
- **PRD Section:** 2, 5, 19
- **Acceptance criteria:** App boots without error. CSS custom properties exist. Zod correctly defaults `VITE_API_BASE_URL` for local development but enforces it strictly for production. Vite compiles `.glsl` files.

**TASK 02 | Libraries & GSAP/Lenis Sync**
- **File path:** `src/lib/lenis.ts`, `src/lib/gsap.ts`, `src/lib/queryClient.ts`, `src/lib/razorpay.ts`, `src/lib/formatters.ts`
- **What to build:** Setup Lenis singleton. Register GSAP plugins (ScrollTrigger, SplitText, Flip). **CRITICAL: Sync GSAP ScrollTrigger with Lenis via `lenisInstance.on('scroll', ScrollTrigger.update)` and `gsap.ticker`.** Setup TanStack query client, currency/date formatters, and dynamic Razorpay script loader. Ensure Razorpay explicitly uses the 'Test Mode' Key ID logic so successful checkouts can be tested without real transactions.
- **Skill to activate:** `scroll-experience`
- **PRD Section:** 10.1, 10.2
- **Acceptance criteria:** GSAP updates precisely on Lenis scroll tick without lag. No scroll animations are attempted until this is verified. Razorpay test mode allows successful mock payments.

### Phase 2 & 3: API & State

**TASK 03 | API Client & Services (Local CORS Ready)**
- **File path:** `src/api/client.ts`, `src/api/*.api.ts`
- **What to build:** Axios instance with base URL from env. Request interceptor for token attachment. Response interceptor with single-flight refresh pattern. Handle local development CORS challenges: ensure the HttpOnly cookie and JWT refresh logic are configured for localhost (`credentials: 'include'` and backend must set `SameSite: lax` for local dev). Implement all API service maps returning strictly typed `ApiResponse<T>`.
- **Skill to activate:** `frontend-design`
- **PRD Section:** 11.1, 11.4
- **Acceptance criteria:** Client attaches tokens correctly; handles 401 token refresh preventing infinite loops. Local auth cookies are sent and received successfully over localhost.

**TASK 03.5 | Mocking Fallback (MSW)**
- **File path:** `src/mocks/browser.ts`, `src/mocks/handlers.ts`
- **What to build:** Setup Mock Service Worker (MSW) to intercept API requests. Create fallback mock data for products, categories, and auth state. This ensures the frontend 'Masterpiece' can be built and animated independently, even if the local backend server is down. Add a toggle in `src/main.tsx` to conditionally start the worker if a mock env var is true.
- **Skill to activate:** `frontend-design`
- **PRD Section:** N/A (Local Dev Addition)
- **Acceptance criteria:** Frontend can load mock data seamlessly and all 3D/GSAP elements function without a running backend.

**TASK 04 | State Stores & Hooks**
- **File path:** `src/store/*.ts`, `src/hooks/*.ts`
- **What to build:** Zustand stores (`authStore`, `cartStore`, `uiStore`). Define `useProducts`, `useProduct`, `useCart` TanStack query hooks using standardized query keys.
- **Skill to activate:** `frontend-design`
- **PRD Section:** 6.2, 6.4, 11.2, 11.3, 12
- **Acceptance criteria:** Auth state runs strictly in memory. Stores correctly expose optimistic update methods.

### Phase 4: Shaders (GLSL)

**TASK 05 | GLSL Shaders Core**
- **File path:** `src/shaders/*.glsl`
- **What to build:** Write raw GLSL for `particleField`, `heroNoise`, and `fabricRipple`.
  - **Hero/Particle Uniforms:** `u_time` (float), `u_mouse` (vec2), `u_scrollY` (float). 
  - **Hero/Particle Math:** Simplex noise + wave deformation applied to position. Mouse parallax: `offset xy by (u_mouse - 0.5) * 30.0`.
  - **FabricRipple Uniforms:** `u_time` (float), `u_mouse` (vec2), `u_strength` (float), `u_texture` (sampler2D).
  - **FabricRipple Math:** `float wave = sin(dist * 12.0 - u_time * 4.0) * exp(-dist * 3.0); pos.z += wave * 0.08 * u_strength;`
- **Skill to activate:** `shader-programming-glsl`
- **PRD Section:** 7.1.2, 7.3.2, 9.1, 9.2, 9.4
- **Acceptance criteria:** Code compiles without syntax errors. Math exactly mirrors PRD requirements.

### Phase 5 & 6: Design System & Animation Primitives

**TASK 06 | UI Primitives**
- **File path:** `src/components/ui/*.tsx`
- **What to build:** Button (all variants with `MagneticButton` logic), Badge, GlassCard, PremiumCard, Input, Select, Checkbox, Toast, Spinner, Skeleton shapes, StarRating, PriceDisplay (paise formatter), SizeGuide, ErrorBoundary. Modal and Drawer using Framer Motion.
- **Skill to activate:** `ui-ux-pro-max`, `high-end-visual-design`
- **PRD Section:** 2.2, 8.2, 8.3
- **Acceptance criteria:** Cards render with precise glass-morphism shadows and border radiuses. Modal and Drawer animate via `AnimatePresence`. Buttons support cursor-magnetic hover.

**TASK 07 | Animation Wrappers**
- **File path:** `src/components/animations/*.tsx`, `src/components/layout/CustomCursor.tsx`
- **What to build:** Wrap GSAP into reusable components: `SplitText`, `RevealOnScroll`, `MagneticButton`, `TextScramble`, `CountUp`, `MarqueeStrip`, `ParallaxLayer`. Build `CustomCursor` using GSAP `quickTo`.
- **Skill to activate:** `animejs-animation`, `magic-animator`
- **PRD Section:** 8.4, 10.3, 10.4
- **Acceptance criteria:** Components safely register ScrollTriggers and cleanup on unmount. Cursor expands on hover and hides on touch.

### Phase 7: 3D Components

**TASK 08 | 3D Scenes & R3F**
- **File path:** `src/components/three/*.tsx`
- **What to build:** 
  - `ParticleField.tsx`: 8000 points (desktop) using `particleField.vert.glsl`.
  - `HeroCanvas.tsx`: Orthographic camera, plane geometry, `heroNoise.vert.glsl`, `PostProcessing.tsx` (Bloom + Vignette).
  - `CategoryOrb.tsx`: SphereGeometry with Cloudinary texture, sunset environment, floating animation.
  - `FabricRipple.tsx`: Plane geometry, `fabricRipple.vert.glsl` logic.
  - `CartPortal.tsx`: Morphing 3D icon for navbar.
- **Skill to activate:** `threejs-skills`, `threejs-animation`, `threejs-shaders`, `threejs-lighting`, `threejs-materials`, `threejs-postprocessing`, `threejs-geometry`, `spline-3d-integration`
- **PRD Section:** 7.1.5, 9.1, 9.2, 9.3, 9.4
- **Acceptance criteria:** R3F loops respect `frameloop="demand"` where possible. `<Canvas>` sets `dpr={[1, 2]}`. Fallbacks exist for mobile (reduced counts) and `VITE_ENABLE_3D=false`.

### Phase 8, 9, 10: Layout & Features

**TASK 09 | Layout & Navigation**
- **File path:** `src/components/layout/*.tsx`
- **What to build:** `RootLayout` (Lenis + Navbar + Footer). `Navbar` (transparent → scrolled state using ScrollTrigger). `MobileNav` (Framer motion drawer). `PageTransition` (Magenta curtain slide).
- **Skill to activate:** `ui-ux-pro-max`
- **PRD Section:** 8.1, 8.5
- **Acceptance criteria:** Nav changes bg after 80px scroll. Page routing triggers curtain animation seamlessly.

**TASK 10 | Product Components**
- **File path:** `src/components/product/*.tsx`
- **What to build:** `ProductCard` (image zoom on hover, quick view trigger). `ProductGrid` (responsive grid with stagger reveal). `ProductFilters` (collapsible tree, dual slider, variants). `ProductImageGallery` (main + thumbs). `ProductVariantSelector` (size/color chips). `ProductReviews`, `RelatedProducts`.
- **Skill to activate:** `frontend-design`
- **PRD Section:** 7.2.2, 7.2.3, 7.3.3, 7.3.4
- **Acceptance criteria:** Product cards stagger-reveal using ScrollTrigger. Filters sync state. Cloudinary transformations applied to images, with a robust local 'Placeholder' fallback if an image ID is missing (for local dev resilience).

**TASK 11 | Cart Components**
- **File path:** `src/components/cart/*.tsx`
- **What to build:** `CartDrawer` (Framer motion from right). `CartItem` (qty controls, delete). `CartSummary` (subtotal, GST, shipping).
- **Skill to activate:** `ui-ux-pro-max`
- **PRD Section:** 7.4.1
- **Acceptance criteria:** Drawer animates in smoothly. Summary accurately formats paise to INR.

### Phase 11: Pages

*(For all Page Tasks, ensure dependencies on UI/3D components are met before starting.)*

**TASK 12 | Home Page**
- **File path:** `src/routes/Home.tsx`
- **What to build:** Assemble full Home page sequence.
- **Layout Spec:** Hero Section (100svh) → MarqueeStrip → FeaturedCollections (3-col asymmetric) → CategoryShowcase → New Arrivals (pinned horizontal scroll) → TrustBadges → FeaturedProducts (masonry) → BrandStory → Newsletter.
- **3D Components Used:** `HeroCanvas`, `ParticleField`, `CategoryOrb`.
- **API Endpoints Consumed:** `/api/v1/products?isFeatured=true`, `/api/v1/categories`, `/api/v1/products?sort=createdAt:desc`.
- **Animation Triggers:** Timeline entry on load (staggered split text). ScrollTrigger exit parallax. Pinned horizontal scroll for New Arrivals. Orb hover scaling.
- **Skill to activate:** `high-end-visual-design`, `scroll-experience`
- **PRD Section:** 7.1

**TASK 13 | Product Listing & Category Pages**
- **File path:** `src/routes/ProductListing.tsx`, `src/routes/CategoryPage.tsx`, `src/routes/Search.tsx`
- **What to build:** List pages with filter sidebar and active search.
- **Layout Spec:** 2-column (260px sidebar + 1fr grid). Mobile: Bottom sheet drawer for filters. Search: Auto-focus input + debounced grid.
- **3D Components Used:** `ParticleField` (global). Spline element for empty states.
- **API Endpoints Consumed:** `/api/v1/products?{filters}`, `/api/v1/products/search?q=`.
- **Animation Triggers:** Framer motion layout transitions for grid changes. Staggered reveal for cards.
- **Skill to activate:** `frontend-design`
- **PRD Section:** 7.2, 7.9

**TASK 14 | Product Detail Page**
- **File path:** `src/routes/ProductDetail.tsx`
- **What to build:** Interactive product view.
- **Layout Spec:** 2-column (1fr image + 480px details). Accordion for description. Horizontal strip for related items.
- **3D Components Used:** `FabricRipple` (mapped over main image).
- **API Endpoints Consumed:** `GET /api/v1/products/:slug`, `POST /api/v1/cart`.
- **Animation Triggers:** Fabric ripple activates on pointer move over image container. Framer motion cross-fade on variant change. Navbar cart icon bounces on add to cart.
- **Skill to activate:** `ui-ux-pro-max`, `magic-animator`
- **PRD Section:** 7.3

**TASK 15 | Checkout & Cart Page**
- **File path:** `src/routes/Checkout.tsx`, `src/routes/Cart.tsx`, `src/routes/OrderSuccess.tsx`
- **What to build:** Checkout accordion flow, Razorpay injection, Success screen.
- **Layout Spec:** Cart: 2-column (items + summary). Checkout: single-page accordion (Framer Motion). Success: Full-screen celebration.
- **3D Components Used:** Confetti particle burst (Three.js Points) on Order Success.
- **API Endpoints Consumed:** `GET /api/v1/users/me/addresses`, `POST /api/v1/orders`, `POST /api/v1/orders/:id/verify-payment`.
- **Animation Triggers:** Accordion slide in/out. Confetti burst on mount.
- **Skill to activate:** `frontend-design`
- **PRD Section:** 7.4.2, 7.5, 7.6

**TASK 16 | Auth & Profile Pages**
- **File path:** `src/routes/Login.tsx`, `src/routes/Register.tsx`, `src/routes/Profile.tsx`, `src/routes/Orders.tsx`, `src/routes/OrderDetail.tsx`
- **What to build:** Auth flows and user account management.
- **Layout Spec:** Auth: Split-screen (WebGL left, form right). Profile: Multi-section (info, address book, orders).
- **3D Components Used:** `ParticleField` background.
- **API Endpoints Consumed:** `/api/v1/auth/login`, `/api/v1/auth/register`, `/api/v1/users/me`, `/api/v1/orders`.
- **Animation Triggers:** Form fields stagger-reveal on mount. Animated step indicator for order timeline.
- **Skill to activate:** `ui-ux-pro-max`
- **PRD Section:** 7.7, 7.8

**TASK 17 | Admin Dashboard**
- **File path:** `src/routes/admin/*.tsx`
- **What to build:** Admin portal behind role guards.
- **Layout Spec:** Sidebar + Content area. Lighter theme variant.
- **3D Components Used:** None (Minimal motion).
- **API Endpoints Consumed:** `/api/v1/admin/products/low-stock`, `/api/v1/admin/orders`, CRUD endpoints.
- **Animation Triggers:** None (performance-conscious).
- **Skill to activate:** `frontend-design`
- **PRD Section:** 7.10

### Phase 12 & 13: Routing & QA

**TASK 18 | Routing & Main Assembly**
- **File path:** `src/routes/index.tsx`, `src/App.tsx`, `src/main.tsx`
- **What to build:** Wire `react-router-dom`. Add `RequireAuth` and `RequireAdmin` guards. Wrap `App` in `RootLayout`, `LenisProvider`, `QueryClientProvider`. Setup lazy loading boundaries.
- **Skill to activate:** `frontend-design`
- **PRD Section:** 4.0, 6.1, 14.1
- **Acceptance criteria:** Routing functions smoothly. Lazy loaded chunks separate correctly. Protected routes immediately redirect unauthorized users.

**TASK 19 | Final QA & Optimization Pass**
- **File path:** Entire codebase.
- **What to build:** Execute final checklist mapping to PRD Sections 13 and 14.
- **Skill to activate:** `ui-ux-pro-max`
- **PRD Section:** 13, 14, 16
- **Acceptance criteria (Must pass all):**
  - [ ] Security: Access token stored *only* in Zustand memory, not `localStorage`.
  - [ ] Security: Single-flight refresh logic works under concurrent requests.
  - [ ] Security: DOMPurify applied to user-generated HTML.
  - [ ] Security: `npm audit` shows zero high/critical vulnerabilities.
  - [ ] Security: Admin routes enforce client-side `role === 'ADMIN'`.
  - [ ] Performance: Three.js/R3F split into separate async chunk via `vite.config.ts`.
  - [ ] Performance: Images utilize Cloudinary transformations (`f_auto,q_auto,w_400`).
  - [ ] Performance: Skeleton loaders prevent Cumulative Layout Shift (CLS < 0.1).
  - [ ] Accessibility: Keyboard navigation (Tab) traverses UI logically with visible focus outlines.
  - [ ] Accessibility: `prefers-reduced-motion` fully disables GSAP and Three.js animations.

---

**Execution rules for Claude:**  
You must output a confirmation message explicitly stating you understand the sequence before beginning Task 01. Complete one Task at a time. Do not combine tasks. Use the specific skills noted. You are clear to proceed.
