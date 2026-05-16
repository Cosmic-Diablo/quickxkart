import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useDebounce } from '@/hooks/useDebounce';
import { useProductSearch } from '@/hooks/useProducts';
import { useUIStore } from '@/store/uiStore';
import { Input } from '@/components/ui/Input';
import { ProductGrid } from '@/components/product/ProductGrid';
import { Seo } from '@/components/seo';
import { stripHtml } from '@/lib/sanitize';
import { cn } from '@/lib/cn';

const RECENT_KEY = 'qxk_recent_searches';
const RECENT_MAX = 5;

function loadRecent(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = sessionStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveRecent(query: string) {
  if (typeof window === 'undefined' || !query.trim()) return;
  // Plain-text only — search history is never rendered as HTML, so strip
  // any tags that may have slipped through (e.g. pasted from the address bar).
  const cleaned = stripHtml(query.trim()).slice(0, 80);
  if (!cleaned) return;
  try {
    const list = loadRecent().filter((x) => x !== cleaned);
    list.unshift(cleaned);
    sessionStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, RECENT_MAX)));
  } catch {
    /* sessionStorage unavailable — ignore */
  }
}

export default function Search() {
  const [params, setParams] = useSearchParams();
  const initial = params.get('q') ?? '';
  const [query, setQuery] = useState(initial);
  const debounced = useDebounce(query, 300);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [recent, setRecent] = useState<string[]>(() => loadRecent());
  const openQuickView = useUIStore((s) => s.openQuickView);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (debounced.trim().length >= 2) {
      const next = new URLSearchParams(params);
      next.set('q', debounced);
      setParams(next, { replace: true });
      saveRecent(debounced);
      setRecent(loadRecent());
    }
  }, [debounced]); // eslint-disable-line react-hooks/exhaustive-deps

  const { data, isLoading } = useProductSearch(query, debounced);
  const items = data?.items ?? [];

  const seoTitle = query.trim()
    ? `Search results for "${query.trim().slice(0, 60)}"`
    : 'Search';

  return (
    <div className="container-q section-q">
      <Seo
        title={seoTitle}
        description="Search QuickXKart for sarees, kurtas, ethnic, western and fusion fashion across 100,000+ styles."
        canonical={`/search${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`}
        noIndex
      />
      <header className="mb-8">
        <p className="text-label-mono text-[color:var(--color-gold)]">Search</p>
        <h1 className="font-[family-name:var(--font-editorial)] mt-2 text-3xl text-white md:text-5xl">
          What are you looking for?
        </h1>
      </header>

      <Input
        ref={inputRef}
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search sarees, kurtas, accessories..."
        aria-label="Search products"
        className="text-lg"
        leftIcon={
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        }
      />

      {recent.length > 0 && !query && (
        <section className="mt-6">
          <p className="text-label-mono mb-3 text-[color:var(--color-text-muted)]">
            Recent searches
          </p>
          <div className="flex flex-wrap gap-2">
            {recent.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setQuery(r)}
                className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 text-sm text-[color:var(--color-text-secondary)] transition-colors hover:bg-white/10 hover:text-white"
              >
                {r}
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="mt-12">
        {!query.trim() ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className={cn(
              'flex min-h-[320px] flex-col items-center justify-center text-center',
              'rounded-lg border border-dashed border-white/10 p-10'
            )}
          >
            <span className="font-[family-name:var(--font-display)] text-6xl text-[color:var(--color-brand-magenta)]/40">
              ✨
            </span>
            <p className="mt-4 text-[color:var(--color-text-muted)]">
              Start typing to discover.
            </p>
          </motion.div>
        ) : query.trim().length < 2 ? (
          <p className="text-[color:var(--color-text-muted)]">
            Type at least 2 characters...
          </p>
        ) : isLoading ? (
          <ProductGrid products={[]} isLoading skeletonCount={8} />
        ) : items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="flex min-h-[320px] flex-col items-center justify-center rounded-lg border border-dashed border-white/10 p-10 text-center"
          >
            <p className="font-[family-name:var(--font-editorial)] text-2xl text-white">
              Nothing found
            </p>
            <p className="mt-2 text-[color:var(--color-text-muted)]">
              No results for "{query}". Try another keyword or{' '}
              <Link to="/products" className="text-[color:var(--color-brand-magenta-light)] underline">
                browse all
              </Link>
              .
            </p>
          </motion.div>
        ) : (
          <ProductGrid
            products={items}
            isLoading={false}
            onQuickView={openQuickView}
          />
        )}
      </div>
    </div>
  );
}
