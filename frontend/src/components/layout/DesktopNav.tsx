import { NavLink, Link } from 'react-router-dom';
import { useCategories } from '@/hooks/useProducts';
import { cn } from '@/lib/cn';
import type { Category } from '@/types/product';

// Curated fallback shown before the category tree loads (or if the API is down),
// so the nav never renders empty. Mirrors the active top-levels by sortOrder.
const FALLBACK: Pick<Category, 'name' | 'slug'>[] = [
  { name: 'Women', slug: 'women' },
  { name: 'Men', slug: 'men' },
  { name: 'Kids', slug: 'kids' },
  { name: 'Jewelry', slug: 'jewelry' },
  { name: 'Bags', slug: 'bags' },
  { name: 'Accessories', slug: 'accessories' },
];

/**
 * Desktop primary nav (PRD §8.1) — data-driven from the live category tree.
 *
 * Each active top-level renders a magenta-underline NavLink. Top-levels that
 * have active children also reveal a mega-menu panel on hover OR keyboard focus
 * (a `pt-3` bridge keeps the hover continuous across the gap, and
 * `group-focus-within` makes it operable without a mouse). Empty categories are
 * already filtered server-side (`getCategoryTree` returns only `isActive` rows),
 * so the menu hides empty cats for free and scales to a 100k catalog.
 */
export function DesktopNav() {
  const { data: categories } = useCategories();
  const tops = categories?.length ? categories : (FALLBACK as Category[]);

  return (
    <ul className="hidden items-center gap-1 md:flex">
      {tops.map((cat) => {
        const children = (cat.children ?? []).filter((c) => c.isActive !== false);
        const hasChildren = children.length > 0;
        const to = `/category/${cat.slug}`;

        return (
          <li key={cat.slug} className="group relative">
            <NavLink
              to={to}
              end={false}
              aria-haspopup={hasChildren || undefined}
              className={({ isActive }) =>
                cn(
                  'group/link relative inline-flex items-center px-4 py-2.5 text-[14px] font-medium tracking-wide transition-colors',
                  'text-[color:var(--color-text-secondary)] hover:text-white',
                  isActive && 'text-white'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span>{cat.name}</span>
                  <span
                    aria-hidden
                    className={cn(
                      'absolute inset-x-3 -bottom-0.5 h-px origin-left scale-x-0 bg-[color:var(--color-brand-magenta)] transition-transform duration-200 ease-out group-hover:scale-x-100',
                      isActive && 'scale-x-100'
                    )}
                  />
                </>
              )}
            </NavLink>

            {hasChildren && (
              // pt-3 = invisible hover-bridge so the cursor can cross into the panel.
              <div
                className="invisible absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3 opacity-0 transition-[opacity,transform] duration-200 ease-out group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100"
                role="menu"
                aria-label={`${cat.name} categories`}
              >
                <div
                  className="rounded-xl border border-white/[0.08] p-3 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.6)] backdrop-blur-xl"
                  style={{
                    background:
                      'linear-gradient(160deg, rgba(13,18,53,0.97) 0%, rgba(7,8,28,0.97) 100%)',
                  }}
                >
                  <div
                    className={cn(
                      'grid gap-x-6 gap-y-0.5',
                      children.length > 6 ? 'grid-cols-2' : 'grid-cols-1'
                    )}
                  >
                    {children.map((child) => (
                      <Link
                        key={child.slug}
                        to={`/category/${child.slug}`}
                        role="menuitem"
                        className="block whitespace-nowrap rounded-md px-3 py-2 text-[13px] text-[color:var(--color-text-secondary)] transition-colors hover:bg-white/[0.05] hover:text-white"
                      >
                        {child.name}
                      </Link>
                    ))}
                  </div>
                  <Link
                    to={to}
                    role="menuitem"
                    className="mt-1 flex items-center gap-1.5 border-t border-white/[0.06] px-3 pt-2.5 text-[12px] font-medium tracking-wide text-[color:var(--color-brand-magenta)] transition-colors hover:text-[color:var(--color-brand-magenta-light)]"
                  >
                    Shop all {cat.name}
                    <span aria-hidden>→</span>
                  </Link>
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
