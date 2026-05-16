import { useCategories } from '@/hooks/useProducts';
import { DataTable, type Column } from '@/components/admin';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import type { Category } from '@/types/product';

const columns: Column<Category>[] = [
  {
    key: 'id',
    header: 'ID',
    render: (r) => <span className="font-[family-name:var(--font-label)] text-white">{r.id}</span>,
    sortValue: (r) => r.id,
    width: '70px',
  },
  {
    key: 'name',
    header: 'Name',
    render: (r) => <span className="font-medium text-white">{r.name}</span>,
    sortValue: (r) => r.name,
  },
  {
    key: 'slug',
    header: 'Slug',
    render: (r) => <span className="font-[family-name:var(--font-label)] text-[color:var(--color-text-muted)]">{r.slug}</span>,
    sortValue: (r) => r.slug,
  },
  {
    key: 'parent',
    header: 'Parent',
    render: (r) => r.parentId ? `#${r.parentId}` : '—',
    sortValue: (r) => r.parentId ?? 0,
  },
  {
    key: 'status',
    header: 'Status',
    render: (r) => (
      <Badge variant={r.isActive ? 'success' : 'error'} pill>
        {r.isActive ? 'Active' : 'Inactive'}
      </Badge>
    ),
    sortValue: (r) => (r.isActive ? 'active' : 'inactive'),
  },
  {
    key: 'children',
    header: 'Sub-categories',
    render: (r) => r.children?.length ?? 0,
    sortValue: (r) => r.children?.length ?? 0,
    align: 'center',
  },
];

/**
 * AdminCategories — minimal CRUD list using the existing categoriesApi tree.
 */
export default function AdminCategories() {
  const { data: categories, isLoading } = useCategories();

  // Flatten the tree for table display
  const flatList: Category[] = [];
  if (categories) {
    for (const cat of categories) {
      flatList.push(cat);
      if (cat.children) {
        for (const child of cat.children) {
          flatList.push(child);
        }
      }
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-32">
        <Spinner size="lg" label="Loading categories" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-editorial)] text-2xl font-semibold text-white">
          Categories
        </h1>
        <p className="mt-1 text-[14px] text-[color:var(--color-text-secondary)]">
          {flatList.length} categories
        </p>
      </div>
      <DataTable
        columns={columns}
        data={flatList}
        rowKey={(r) => r.id}
        emptyMessage="No categories found"
      />
    </div>
  );
}
