import { useMemo, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

// ─── Column definition ────────────────────────────────────────────

export interface Column<T> {
  key: string;
  header: string;
  /** Render cell content. Receives the row. */
  render: (row: T) => ReactNode;
  /** Optional sort accessor — returns a string or number for comparison. */
  sortValue?: (row: T) => string | number;
  /** Prevent sorting on this column. */
  disableSort?: boolean;
  /** Column width hint. */
  width?: string;
  /** Align cell content. */
  align?: 'left' | 'center' | 'right';
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  /** Unique key extractor for each row. */
  rowKey: (row: T) => string | number;
  /** Empty-state message. */
  emptyMessage?: string;
  className?: string;
  /** Optional: click row handler. */
  onRowClick?: (row: T) => void;
}

type SortDirection = 'asc' | 'desc';

/**
 * DataTable — client-side sortable table for ≤100 rows.
 * Minimal styling aligned to the admin lighter theme.
 */
export function DataTable<T>({
  columns,
  data,
  rowKey,
  emptyMessage = 'No data available',
  className,
  onRowClick,
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>('asc');

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const sortedData = useMemo(() => {
    if (!sortKey) return data;
    const col = columns.find((c) => c.key === sortKey);
    if (!col?.sortValue) return data;
    const accessor = col.sortValue;
    return [...data].sort((a, b) => {
      const aVal = accessor(a);
      const bVal = accessor(b);
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
      }
      const cmp = String(aVal).localeCompare(String(bVal));
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [data, sortKey, sortDir, columns]);

  const alignClass = (align?: 'left' | 'center' | 'right') => {
    if (align === 'center') return 'text-center';
    if (align === 'right') return 'text-right';
    return 'text-left';
  };

  return (
    <div
      className={cn(
        'overflow-x-auto rounded-xl border border-white/10 bg-[color:var(--color-bg-surface)]',
        className
      )}
    >
      <table className="w-full text-[14px]">
        <thead>
          <tr className="border-b border-white/10">
            {columns.map((col) => {
              const sortable = !col.disableSort && !!col.sortValue;
              const isActive = sortKey === col.key;
              return (
                <th
                  key={col.key}
                  className={cn(
                    'px-4 py-3 font-[family-name:var(--font-label)] text-[11px] uppercase tracking-[0.1em] text-[color:var(--color-text-muted)]',
                    alignClass(col.align),
                    sortable && 'cursor-pointer select-none hover:text-white'
                  )}
                  style={col.width ? { width: col.width } : undefined}
                  onClick={sortable ? () => handleSort(col.key) : undefined}
                  aria-sort={
                    isActive
                      ? sortDir === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : undefined
                  }
                >
                  <span className="inline-flex items-center gap-1">
                    {col.header}
                    {sortable && (
                      <span className="inline-flex flex-col text-[8px] leading-none">
                        <span
                          className={cn(
                            isActive && sortDir === 'asc'
                              ? 'text-[color:var(--color-brand-magenta)]'
                              : 'opacity-30'
                          )}
                        >
                          ▲
                        </span>
                        <span
                          className={cn(
                            isActive && sortDir === 'desc'
                              ? 'text-[color:var(--color-brand-magenta)]'
                              : 'opacity-30'
                          )}
                        >
                          ▼
                        </span>
                      </span>
                    )}
                  </span>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sortedData.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-12 text-center text-[color:var(--color-text-muted)]"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            sortedData.map((row) => (
              <tr
                key={rowKey(row)}
                className={cn(
                  'border-b border-white/5 transition-colors last:border-0',
                  onRowClick
                    ? 'cursor-pointer hover:bg-white/[0.03]'
                    : 'hover:bg-white/[0.02]'
                )}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      'px-4 py-3 text-[color:var(--color-text-secondary)]',
                      alignClass(col.align)
                    )}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
