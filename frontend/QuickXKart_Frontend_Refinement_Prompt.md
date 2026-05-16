# QuickXKart Frontend — Production Refinement Prompt
> Feed this entire file to Claude Opus 4.7 in a single session with your codebase attached.

---

## 🧠 Context

You are refining **QuickXKart** — a production-grade Indian fashion e-commerce platform (React + Vite, dark theme, navy/black bg, hot-pink `#FF1F6E` + electric-blue `#4B6BFB` brand colors). The backend is Node.js/Express + MySQL, already connected. Frontend deploys to Vercel.

The current site has **5 critical issues** that must all be fixed in one pass. Do NOT skip any. After fixing bugs, apply the full UI polish pass described below.

---

## 🐛 Bug Fixes (Non-Negotiable — Fix All 5)

### Bug 1 — Price Component: Wrong Font & Too Small

**Symptom:** Price text (e.g., `₹899`, `₹1,999`, `55% OFF`) is tiny, hard to read, and the ₹ Rupee symbol renders misaligned.

**Fix:**
- Load `Noto Sans` from Google Fonts — it has perfect Devanagari + Rupee symbol support
- Price component should use this exact structure:
```jsx
// PriceDisplay.jsx
<div className="price-block">
  <span className="price-current">₹{salePrice.toLocaleString('en-IN')}</span>
  <span className="price-original">₹{originalPrice.toLocaleString('en-IN')}</span>
  <span className="price-badge">{discountPct}% OFF</span>
</div>
```
```css
.price-block { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; }
.price-current { font-family: 'Noto Sans', sans-serif; font-size: clamp(1.25rem, 2.5vw, 1.75rem); font-weight: 700; color: #FFFFFF; letter-spacing: -0.02em; }
.price-original { font-family: 'Noto Sans', sans-serif; font-size: clamp(0.875rem, 1.5vw, 1rem); color: #888; text-decoration: line-through; }
.price-badge { font-size: clamp(0.75rem, 1.2vw, 0.875rem); font-weight: 700; color: #00E676; background: rgba(0,230,118,0.12); padding: 2px 8px; border-radius: 4px; letter-spacing: 0.04em; }
```
- Apply `toLocaleString('en-IN')` on ALL price fields across the entire codebase — Indian number formatting (1,00,000 not 100,000)
- Audit every component that renders a price and replace with `<PriceDisplay />` component

---

### Bug 2 — Hero Section: Replace the Cheap WebGL Balls

**Symptom:** The homepage hero shows floating dark spheres with "QuickXKart" text wrapping around them labeled FOOTWEAR, MEN, WOMEN, KIDS, ACCESSORIES. This looks like a generic Three.js demo, not a brand.

**Fix — Replace with: Kinetic Fabric Particle Hero**

Install dependencies:
```bash
npm install three @react-three/fiber @react-three/drei gsap
```

Build a new `HeroCanvas.jsx` component using `@react-three/fiber`. The concept:

**"Flowing Silk Threads"** — thousands of thin particle lines that simulate flowing fabric/silk, forming and dissolving into the QuickXKart logo mark. Color palette: deep navy background, threads animate in hot-pink `#FF1F6E` and electric-blue `#4B6BFB` with gold `#F5B731` accents.

Exact implementation approach:
1. Use `THREE.Points` with a custom `ShaderMaterial` — instanced particles (~8000 points)
2. Particles flow in sine-wave patterns mimicking draped fabric
3. On mount, particles converge from random positions into a silk-flow pattern
4. Mouse parallax: `useFrame` + mouse position shifts the particle field subtly (max 0.3 unit displacement)
5. The hero text "WEAR THE STATEMENT" stays as HTML overlay (already looks good — keep it)
6. Remove the balls entirely — `THREE.Mesh` sphere objects gone

Particle shader (vertex):
```glsl
uniform float uTime;
uniform vec2 uMouse;
attribute float aRandom;
void main() {
  vec3 pos = position;
  pos.x += sin(uTime * 0.5 + aRandom * 6.28) * 0.3;
  pos.y += cos(uTime * 0.4 + aRandom * 3.14) * 0.2;
  pos.xy += uMouse * 0.15 * (1.0 - aRandom);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  gl_PointSize = mix(1.5, 4.0, aRandom);
}
```

Particle shader (fragment):
```glsl
uniform vec3 uColorA; // #FF1F6E
uniform vec3 uColorB; // #4B6BFB
uniform float uTime;
varying float vRandom;
void main() {
  float dist = length(gl_PointCoord - vec2(0.5));
  if(dist > 0.5) discard;
  vec3 color = mix(uColorA, uColorB, sin(uTime * 0.3 + vRandom) * 0.5 + 0.5);
  gl_FragColor = vec4(color, 0.85);
}
```

Cleanup: In the component's `useEffect` cleanup, call `renderer.dispose()` and `geometry.dispose()` to prevent the `removeChild` error (see Bug 4).

---

### Bug 3 — Homepage: Massive Empty Space Below Nav

**Symptom:** After the navbar, there is a giant blank dark area before any content loads. Looks broken.

**Root causes to investigate and fix:**

1. **Hero height issue** — The hero section likely has `height: 100vh` but content inside is positioned absolutely and failing to render (possibly waiting for a font, image, or API call). Add a loading skeleton:
```jsx
// In Hero.jsx, wrap with Suspense
<Suspense fallback={<HeroSkeleton />}>
  <HeroCanvas />
</Suspense>
```
```jsx
// HeroSkeleton.jsx
const HeroSkeleton = () => (
  <div style={{ height:'100vh', background:'linear-gradient(135deg,#0a0a1a 0%,#1a0a2e 100%)', display:'flex', alignItems:'center', justifyContent:'center' }}>
    <div className="skeleton-pulse" style={{ width:600, height:80, borderRadius:8, background:'rgba(255,31,110,0.08)' }} />
  </div>
);
```

2. **Data fetching gap** — Featured products / categories below the hero likely render nothing while API is loading. Add skeleton cards:
```jsx
// ProductGrid.jsx
{loading ? (
  Array(8).fill(0).map((_, i) => <ProductCardSkeleton key={i} />)
) : (
  products.map(p => <ProductCard key={p.id} product={p} />)
)}
```

3. **Min-height on all sections** — Every section component (`<FeaturedSection>`, `<CategoryGrid>`, `<BannerStrip>`) must have a `min-height` set so the page doesn't collapse while data loads.

4. **Font flash** — Add to `index.html` `<head>`:
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;600;700&family=Bebas+Neue&family=DM+Sans:wght@300;400;500&display=swap" rel="stylesheet">
```
Add `font-display: swap` fallback in CSS body.

---

### Bug 4 — Category Page Crash: `removeChild` Error

**Symptom:** Navigating to `/category/men` (or any category) throws:
> `Failed to execute 'removeChild' on 'Node': The node to be removed is not a child of this node`

**Root cause:** A Three.js / WebGL canvas OR a third-party animation library is not properly unmounting. React tries to remove a DOM node that the WebGL renderer already detached.

**Fix — Three.js cleanup pattern (apply everywhere a canvas/renderer exists):**
```jsx
useEffect(() => {
  // ... your Three.js setup ...
  const renderer = new THREE.WebGLRenderer({ canvas: canvasRef.current, antialias: true });

  return () => {
    // CRITICAL cleanup order:
    scene.traverse((object) => {
      if (object.geometry) object.geometry.dispose();
      if (object.material) {
        if (Array.isArray(object.material)) {
          object.material.forEach(m => m.dispose());
        } else {
          object.material.dispose();
        }
      }
    });
    renderer.dispose();
    renderer.forceContextLoss();
    // Only remove if still mounted
    if (canvasRef.current && canvasRef.current.parentNode) {
      canvasRef.current.parentNode.removeChild(canvasRef.current);
    }
  };
}, []);
```

**If using `@react-three/fiber`** (recommended), use the `<Canvas>` component — it handles disposal automatically. Don't mix raw Three.js imperative code with React's render cycle.

**Also check:** Any GSAP `ScrollTrigger` instances — call `ScrollTrigger.kill()` in cleanup.

**Also check:** Any `document.createElement('canvas')` calls — move these inside `useRef` and clean up properly.

---

### Bug 5 — Category Page: Content Not Loading After Error Recovery

**Symptom:** After the error screen, clicking "Try again" works — but content should load the FIRST time without error.

**Fix:** Wrap every route-level component in an Error Boundary:
```jsx
// ErrorBoundary.jsx
class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error, info) { console.error('QuickXKart Error:', error, info); }
  render() {
    if (this.state.hasError) {
      return (
        <div className="error-recovery">
          <button onClick={() => this.setState({ hasError: false })}>Try again</button>
        </div>
      );
    }
    return this.props.children;
  }
}
```

In `App.jsx` routes:
```jsx
<Route path="/category/:slug" element={
  <ErrorBoundary key={location.pathname}>
    <CategoryPage />
  </ErrorBoundary>
} />
```

The `key={location.pathname}` forces a fresh Error Boundary instance on every navigation.

---

## 🎨 Full UI Polish Pass

After all bugs are fixed, apply this complete production polish to every page.

### Typography System

**Primary Display Font:** `Bebas Neue` — all hero headings, section titles, product category labels
**Body Font:** `DM Sans` — all body text, descriptions, UI labels
**Price Font:** `Noto Sans` — all prices and rupee symbols
**Indian Character Support:** Add `Noto Sans Devanagari` for any Hindi text

```css
:root {
  --font-display: 'Bebas Neue', 'Impact', sans-serif;
  --font-body: 'DM Sans', system-ui, sans-serif;
  --font-price: 'Noto Sans', 'Noto Sans Devanagari', sans-serif;
}
```

Typography scale:
```css
h1 { font-family: var(--font-display); font-size: clamp(3rem, 8vw, 8rem); letter-spacing: 0.02em; line-height: 0.95; }
h2 { font-family: var(--font-display); font-size: clamp(2rem, 5vw, 4rem); letter-spacing: 0.05em; }
h3 { font-family: var(--font-body); font-size: clamp(1rem, 2vw, 1.25rem); font-weight: 600; }
body, p, span { font-family: var(--font-body); font-size: 1rem; line-height: 1.6; }
```

---

### Color System

```css
:root {
  /* Brand */
  --brand-pink: #FF1F6E;
  --brand-blue: #4B6BFB;
  --brand-gold: #F5B731;
  --brand-green: #00E676;

  /* Backgrounds */
  --bg-primary: #080B18;
  --bg-secondary: #0D1128;
  --bg-card: #111630;
  --bg-elevated: #1A2040;

  /* Borders */
  --border-subtle: rgba(255,255,255,0.06);
  --border-active: rgba(255,31,110,0.4);

  /* Text */
  --text-primary: #F0F2FF;
  --text-secondary: #8892B0;
  --text-muted: #4A5568;

  /* Semantic */
  --discount-color: #00E676;
  --sale-color: #FF1F6E;
  --error-color: #FF5252;
}
```

---

### Navbar — Production Polish

The current navbar is good structurally. Polish it:

```css
/* Glassmorphism navbar */
.navbar {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(8, 11, 24, 0.85);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border-bottom: 1px solid var(--border-subtle);
  padding: 0 clamp(1rem, 4vw, 3rem);
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  transition: background 0.3s ease;
}

/* Nav links */
.nav-link {
  font-family: var(--font-body);
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-secondary);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 8px 0;
  position: relative;
  transition: color 0.2s;
}
.nav-link::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 0;
  height: 2px;
  background: var(--brand-pink);
  transition: width 0.25s ease;
}
.nav-link:hover { color: var(--text-primary); }
.nav-link:hover::after { width: 100%; }
.nav-link.sale { color: var(--brand-pink); font-weight: 700; }
```

Add a **announcement bar** above the navbar:
```jsx
<AnnouncementBar messages={[
  "🎉 Free shipping on orders above ₹999 across India",
  "🔥 Festive Sale: Up to 70% OFF on Ethnic Wear",
  "✨ New Arrivals: Navratri Collection 2026 is LIVE"
]} />
```
```css
.announcement-bar {
  background: linear-gradient(90deg, var(--brand-pink), var(--brand-blue));
  color: white;
  font-size: 0.8rem;
  font-weight: 500;
  text-align: center;
  padding: 8px;
  letter-spacing: 0.05em;
}
```

---

### Hero Section — Final Design

Keep the "WEAR THE STATEMENT" headline. Replace the balls with the silk particle canvas. Complete hero layout:

```jsx
// Hero.jsx
<section className="hero">
  <HeroCanvas />  {/* silk particle WebGL - BEHIND text */}
  <div className="hero-content">
    <p className="hero-eyebrow">FESTIVE DROP · 2026</p>
    <h1 className="hero-headline">WEAR THE<br/>STATEMENT</h1>
    <p className="hero-sub">Ethnic. Western. Fusion. <br/>India's fastest fashion delivered to your door.</p>
    <div className="hero-ctas">
      <Link to="/category/women" className="btn-primary">Shop Women</Link>
      <Link to="/category/men" className="btn-secondary">Shop Men</Link>
    </div>
  </div>
  <div className="hero-scroll-hint">
    <span>SCROLL</span>
    <div className="scroll-line" />
  </div>
</section>
```

```css
.hero {
  position: relative;
  height: 100vh;
  min-height: 600px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.hero-content {
  position: relative;
  z-index: 2;
  text-align: center;
  padding: 0 clamp(1rem, 5vw, 4rem);
}
.hero-eyebrow {
  font-family: var(--font-body);
  font-size: 0.75rem;
  letter-spacing: 0.3em;
  color: var(--brand-gold);
  text-transform: uppercase;
  margin-bottom: 1rem;
}
.hero-headline {
  font-family: var(--font-display);
  font-size: clamp(4rem, 12vw, 11rem);
  line-height: 0.9;
  color: #FFFFFF;
  text-shadow: 0 0 80px rgba(255,31,110,0.3);
  margin-bottom: 1.5rem;
}
.hero-sub {
  font-size: clamp(0.875rem, 1.5vw, 1.1rem);
  color: var(--text-secondary);
  margin-bottom: 2.5rem;
  line-height: 1.8;
}
.btn-primary {
  display: inline-block;
  background: var(--brand-pink);
  color: white;
  padding: 14px 36px;
  border-radius: 2px;
  font-weight: 700;
  font-size: 0.875rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  transition: transform 0.2s, box-shadow 0.2s;
  text-decoration: none;
  margin-right: 12px;
}
.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 30px rgba(255,31,110,0.5);
}
.btn-secondary {
  display: inline-block;
  border: 1px solid rgba(255,255,255,0.25);
  color: white;
  padding: 14px 36px;
  border-radius: 2px;
  font-weight: 500;
  font-size: 0.875rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  text-decoration: none;
  transition: border-color 0.2s, background 0.2s;
}
.btn-secondary:hover {
  border-color: var(--brand-blue);
  background: rgba(75,107,251,0.1);
}
```

---

### Product Card — Production Polish

```jsx
// ProductCard.jsx
<div className="product-card">
  <div className="product-img-wrap">
    <img src={product.image} alt={product.name} loading="lazy" />
    {product.discount > 0 && (
      <span className="product-badge">{product.discount}% OFF</span>
    )}
    <div className="product-actions">
      <button className="action-btn wishlist" aria-label="Add to wishlist">
        <HeartIcon />
      </button>
      <button className="action-btn quick-view" aria-label="Quick view">
        <EyeIcon />
      </button>
    </div>
  </div>
  <div className="product-info">
    <p className="product-brand">{product.brand}</p>
    <h3 className="product-name">{product.name}</h3>
    <PriceDisplay salePrice={product.salePrice} originalPrice={product.price} />
    <div className="product-sizes">
      {product.sizes?.slice(0,4).map(s => (
        <span key={s} className="size-chip">{s}</span>
      ))}
    </div>
  </div>
</div>
```

```css
.product-card {
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  border-radius: 4px;
  overflow: hidden;
  transition: transform 0.25s ease, border-color 0.25s ease;
  cursor: pointer;
}
.product-card:hover {
  transform: translateY(-4px);
  border-color: var(--border-active);
}
.product-img-wrap {
  position: relative;
  aspect-ratio: 3/4;
  overflow: hidden;
  background: var(--bg-secondary);
}
.product-img-wrap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}
.product-card:hover .product-img-wrap img {
  transform: scale(1.06);
}
.product-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  background: var(--brand-pink);
  color: white;
  font-size: 0.7rem;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 2px;
  letter-spacing: 0.05em;
}
.product-actions {
  position: absolute;
  right: 10px;
  top: 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  opacity: 0;
  transform: translateX(10px);
  transition: opacity 0.2s, transform 0.2s;
}
.product-card:hover .product-actions {
  opacity: 1;
  transform: translateX(0);
}
.action-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(8,11,24,0.85);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
}
.action-btn:hover {
  background: var(--brand-pink);
  border-color: var(--brand-pink);
}
.product-info { padding: 14px 16px; }
.product-brand {
  font-size: 0.7rem;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--brand-blue);
  font-weight: 600;
  margin-bottom: 4px;
}
.product-name {
  font-size: 0.9rem;
  color: var(--text-primary);
  font-weight: 500;
  margin-bottom: 10px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.size-chip {
  display: inline-block;
  font-size: 0.65rem;
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
  padding: 2px 6px;
  border-radius: 2px;
  margin-right: 4px;
  margin-top: 8px;
  letter-spacing: 0.05em;
}
```

---

### Category Page Layout

URL: `/category/:slug` (men, women, kids, ethnic, western, sale)

```jsx
// CategoryPage.jsx structure
<div className="category-page">
  <CategoryHero slug={slug} />          {/* Full-width banner, 300px tall */}
  <div className="category-layout">
    <FilterSidebar />                    {/* Left: filters */}
    <div className="product-main">
      <CategoryToolbar                   {/* Sort, filter count, view toggle */}
        resultCount={total}
        onSort={setSort}
        sort={sort}
        view={view}
        onViewChange={setView}
      />
      <ProductGrid
        products={products}
        loading={loading}
        view={view}                      {/* grid | list */}
      />
      <Pagination
        page={page}
        totalPages={totalPages}
        onChange={setPage}
      />
    </div>
  </div>
</div>
```

```css
.category-layout {
  display: grid;
  grid-template-columns: 260px 1fr;
  gap: 2rem;
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem clamp(1rem, 4vw, 3rem);
}
@media (max-width: 768px) {
  .category-layout { grid-template-columns: 1fr; }
}
.product-main .product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1.5rem;
}
```

**Filter Sidebar items for Indian clothing:**
- Price Range (₹ slider)
- Size (XS, S, M, L, XL, XXL, Free Size)
- Color swatches
- Fabric (Cotton, Silk, Georgette, Chiffon, Linen, Polyester, Rayon)
- Occasion (Casual, Festive, Party, Formal, Wedding, Daily)
- Discount (10%+, 20%+, 30%+, 50%+)
- Brand
- Delivery (Within 2 days toggle)

---

### Homepage Sections — Required Structure

Build these sections on the homepage in this order:

1. **`<AnnouncementBar />`** — scrolling text strip
2. **`<Navbar />`** — sticky glass navbar
3. **`<Hero />`** — full screen with silk particle WebGL
4. **`<CategoryOrbs />`** — REPLACE the WebGL balls with flat category cards:
```jsx
// Category cards - clean grid layout
const categories = [
  { label: 'Women', emoji: '👗', slug: 'women', color: '#FF1F6E' },
  { label: 'Men', emoji: '👔', slug: 'men', color: '#4B6BFB' },
  { label: 'Kids', emoji: '🧒', slug: 'kids', color: '#F5B731' },
  { label: 'Footwear', emoji: '👡', slug: 'footwear', color: '#00E676' },
  { label: 'Accessories', emoji: '💍', slug: 'accessories', color: '#FF6B35' },
];
```
```css
.category-strip {
  display: flex;
  gap: 1rem;
  padding: 3rem clamp(1rem, 4vw, 3rem);
  overflow-x: auto;
  scrollbar-width: none;
}
.category-chip {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 20px 28px;
  border: 1px solid var(--border-subtle);
  border-radius: 4px;
  background: var(--bg-card);
  cursor: pointer;
  transition: border-color 0.2s, transform 0.2s;
  text-decoration: none;
}
.category-chip:hover {
  transform: translateY(-3px);
  border-color: var(--color, var(--brand-pink));
}
.category-chip .emoji { font-size: 2rem; }
.category-chip .label {
  font-family: var(--font-body);
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--text-primary);
}
```

5. **`<FeaturedProducts title="Trending Now" />`** — horizontal scroll on mobile, grid on desktop
6. **`<SaleBanner />`** — full-width hot-pink gradient banner: "UPTO 70% OFF · FESTIVE SALE"
7. **`<NewArrivals />`** — "New This Week" product grid
8. **`<EthnicShowcase />`** — 2-col editorial layout: large image left, product stack right
9. **`<BrandsStrip />`** — horizontal brand logos strip
10. **`<Footer />`**

---

### Footer — Production Polish

```jsx
<footer className="footer">
  <div className="footer-grid">
    <div className="footer-brand">
      <Logo />
      <p>India's fastest growing fashion platform. Ethnic to Western, we deliver style at lightning speed.</p>
      <div className="social-links">
        {/* Instagram, Facebook, Pinterest, YouTube icons */}
      </div>
    </div>
    <div className="footer-links">
      <h4>SHOP</h4>
      <ul>
        <li><Link to="/category/women">Women</Link></li>
        <li><Link to="/category/men">Men</Link></li>
        <li><Link to="/category/kids">Kids</Link></li>
        <li><Link to="/sale">Sale</Link></li>
      </ul>
    </div>
    <div className="footer-links">
      <h4>HELP</h4>
      <ul>
        <li><Link to="/orders">Track Order</Link></li>
        <li><Link to="/returns">Returns & Exchange</Link></li>
        <li><Link to="/size-guide">Size Guide</Link></li>
        <li><Link to="/contact">Contact Us</Link></li>
      </ul>
    </div>
    <div className="footer-links">
      <h4>COMPANY</h4>
      <ul>
        <li><Link to="/about">About Us</Link></li>
        <li><Link to="/careers">Careers</Link></li>
        <li><Link to="/blog">Blog</Link></li>
        <li><Link to="/terms">Terms & Privacy</Link></li>
      </ul>
    </div>
    <div className="footer-payments">
      <h4>SAFE PAYMENTS</h4>
      {/* Razorpay, UPI, Visa, Mastercard, Rupay, COD logos */}
      <div className="payment-icons">
        <img src="/icons/razorpay.svg" alt="Razorpay" />
        <img src="/icons/upi.svg" alt="UPI" />
        <img src="/icons/visa.svg" alt="Visa" />
        <img src="/icons/mastercard.svg" alt="Mastercard" />
        <img src="/icons/rupay.svg" alt="RuPay" />
      </div>
      <p className="cod-badge">💵 Cash on Delivery Available</p>
    </div>
  </div>
  <div className="footer-bottom">
    <p>© 2026 QuickXKart. Made with ❤️ in India.</p>
    <p>All prices in Indian Rupees (₹). Inclusive of all taxes.</p>
  </div>
</footer>
```

---

## 📱 Mobile Responsiveness — Required

Every page must work perfectly on 375px width:
- Navbar: hamburger menu on `< 768px`, slide-in drawer
- Hero: headline `clamp(3rem, 10vw, 11rem)`, single CTA button
- Product grid: 2 columns on mobile, 1 column below 400px
- Category page: filter as bottom sheet drawer on mobile
- Cart: full-screen slide-over on mobile

---

## ⚡ Performance Checklist

Apply all of these:

```jsx
// 1. Lazy load all route components
const CategoryPage = React.lazy(() => import('./pages/CategoryPage'));
const ProductPage = React.lazy(() => import('./pages/ProductPage'));
const CartPage = React.lazy(() => import('./pages/CartPage'));

// 2. All product images
<img loading="lazy" decoding="async" src={product.image} alt={product.name} />

// 3. Debounce search
const debouncedSearch = useMemo(() => debounce(handleSearch, 300), []);

// 4. Memoize product cards
const ProductCard = React.memo(({ product }) => { ... });
```

In `vite.config.js`:
```js
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-three': ['three', '@react-three/fiber', '@react-three/drei'],
          'vendor-ui': ['gsap', 'framer-motion'],
        }
      }
    },
    chunkSizeWarningLimit: 600,
  }
});
```

---

## 🗂️ Required Pages (All Must Work Without Error)

| Page | Route | Status Required |
|------|--------|----------------|
| Home | `/` | ✅ Hero + sections |
| Women | `/category/women` | ✅ Products + filters |
| Men | `/category/men` | ✅ Products + filters |
| Kids | `/category/kids` | ✅ Products + filters |
| Ethnic | `/category/ethnic` | ✅ Products + filters |
| Western | `/category/western` | ✅ Products + filters |
| Sale | `/sale` | ✅ Sale products |
| Product Detail | `/product/:id` | ✅ Images, sizes, PriceDisplay |
| Cart | `/cart` | ✅ Items, totals in ₹ |
| Wishlist | `/wishlist` | ✅ Saved items |
| Login | `/login` | ✅ Email/phone + OTP |
| Register | `/register` | ✅ Form |
| Profile | `/profile` | ✅ Orders, addresses |
| Search | `/search?q=` | ✅ Results |
| Order Tracking | `/orders/:id` | ✅ Status timeline |

---

## 🔌 API Integration Notes

All API calls go to the backend at `VITE_API_URL` (set in `.env.local`):

```
VITE_API_URL=http://localhost:5000/api
```

Key endpoints to wire:
```
GET  /api/products?category=men&page=1&limit=20&sort=price_asc
GET  /api/products/:id
GET  /api/categories
POST /api/cart/add
GET  /api/cart
DELETE /api/cart/:itemId
POST /api/wishlist/toggle
GET  /api/wishlist
POST /api/orders
GET  /api/orders/:id
POST /api/auth/login
POST /api/auth/register
POST /api/auth/verify-otp
GET  /api/coupons/validate?code=SAVE20
POST /api/payments/razorpay/create-order
POST /api/payments/razorpay/verify
```

Use a centralized `apiClient.js` with Axios:
```js
import axios from 'axios';
const apiClient = axios.create({ baseURL: import.meta.env.VITE_API_URL });
apiClient.interceptors.request.use(config => {
  const token = localStorage.getItem('qxk_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
export default apiClient;
```

---

## ✅ Deliverables Checklist

Before finishing, verify:
- [ ] `npm run build` completes with zero errors
- [ ] All 5 bugs fixed and verified
- [ ] Price displays in ₹ with Indian number format everywhere
- [ ] WebGL balls replaced with silk particle hero
- [ ] No empty space gaps on homepage
- [ ] Category pages load without error on first visit
- [ ] Mobile responsive at 375px
- [ ] All 15 routes render without crashes
- [ ] `Bebas Neue` for headings, `DM Sans` for body, `Noto Sans` for prices
- [ ] Error boundaries on all routes
- [ ] Loading skeletons everywhere data is fetched

---

*End of prompt. Attach your full codebase (or zip) and let Opus 4.7 execute all of the above in one session.*
