import { useState, useCallback } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/api/admin.api';
import { queryKeys } from '@/hooks/queryKeys';
import { formatINR } from '@/lib/formatters';
import { cloudinaryUrl } from '@/lib/cloudinary';
import { DataTable, type Column } from '@/components/admin';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import { toast } from '@/store/uiStore';
import { getApiErrorMessage } from '@/api/client';
import { useProducts } from '@/hooks/useProducts';
import type { Product } from '@/types/product';

/**
 * AdminProducts — product CRUD management with DataTable, edit modal, 
 * delete confirmation, and toggle active.
 */
export default function AdminProducts() {
  const queryClient = useQueryClient();
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');

  // Use the existing product list query (fetches first page with limit 100)
  const { data, isLoading } = useProducts({ limit: 100 });
  const products = data?.pages.flatMap((p) => p.items) ?? [];

  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminApi.deleteProduct(id),
    onSuccess: () => {
      toast.success('Product deleted');
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
      setDeleteId(null);
    },
    onError: (err) => toast.error('Delete failed', getApiErrorMessage(err)),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: number; input: Partial<Product> }) =>
      adminApi.updateProduct(id, input),
    onSuccess: () => {
      toast.success('Product updated');
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
      setEditProduct(null);
    },
    onError: (err) => toast.error('Update failed', getApiErrorMessage(err)),
  });

  const toggleActive = useCallback(
    (product: Product) => {
      updateMutation.mutate({
        id: product.id,
        input: { isActive: !product.isActive },
      });
    },
    [updateMutation]
  );

  const openEdit = useCallback((product: Product) => {
    setEditProduct(product);
    setEditName(product.name);
    setEditPrice(String(product.basePrice / 100));
  }, []);

  const handleEditSave = useCallback(() => {
    if (!editProduct) return;
    updateMutation.mutate({
      id: editProduct.id,
      input: {
        name: editName,
        basePrice: Math.round(parseFloat(editPrice) * 100),
      },
    });
  }, [editProduct, editName, editPrice, updateMutation]);

  const columns: Column<Product>[] = [
    {
      key: 'image',
      header: '',
      render: (row) => {
        const imgUrl = cloudinaryUrl(row.images?.[0]?.cloudinaryId ?? null, {
          width: 48,
          height: 64,
          crop: 'fill',
        });
        return imgUrl ? (
          <img
            src={imgUrl}
            alt={row.name}
            className="h-12 w-9 rounded object-cover"
          />
        ) : (
          <div className="h-12 w-9 rounded bg-[color:var(--color-bg-mid)]" />
        );
      },
      disableSort: true,
      width: '56px',
    },
    {
      key: 'name',
      header: 'Product',
      render: (row) => (
        <div>
          <p className="font-medium text-white">{row.name}</p>
          <p className="text-[12px] text-[color:var(--color-text-muted)]">
            {row.slug}
          </p>
        </div>
      ),
      sortValue: (row) => row.name,
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => row.category?.name ?? '—',
      sortValue: (row) => row.category?.name ?? '',
    },
    {
      key: 'price',
      header: 'Price',
      render: (row) => formatINR(row.basePrice),
      sortValue: (row) => row.basePrice,
      align: 'right',
    },
    {
      key: 'stock',
      header: 'Stock',
      render: (row) => {
        const total = row.variants?.reduce((sum, v) => sum + v.stock, 0) ?? 0;
        return (
          <span
            className={
              total <= 5 ? 'text-[color:var(--color-error)]' : 'text-white'
            }
          >
            {total}
          </span>
        );
      },
      sortValue: (row) =>
        row.variants?.reduce((sum, v) => sum + v.stock, 0) ?? 0,
      align: 'center',
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.isActive ? 'success' : 'error'} pill>
          {row.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
      sortValue: (row) => (row.isActive ? 'active' : 'inactive'),
    },
    {
      key: 'actions',
      header: 'Actions',
      disableSort: true,
      render: (row) => (
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            noMagnetic
            onClick={(e) => {
              e.stopPropagation();
              openEdit(row);
            }}
            aria-label={`Edit ${row.name}`}
          >
            Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            noMagnetic
            onClick={(e) => {
              e.stopPropagation();
              toggleActive(row);
            }}
            aria-label={
              row.isActive ? `Deactivate ${row.name}` : `Activate ${row.name}`
            }
          >
            {row.isActive ? 'Disable' : 'Enable'}
          </Button>
          <Button
            variant="danger"
            size="sm"
            noMagnetic
            onClick={(e) => {
              e.stopPropagation();
              setDeleteId(row.id);
            }}
            aria-label={`Delete ${row.name}`}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Spinner size="lg" label="Loading products" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-editorial)] text-2xl font-semibold text-white">
            Products
          </h1>
          <p className="mt-1 text-[14px] text-[color:var(--color-text-secondary)]">
            {products.length} products
          </p>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={products}
        rowKey={(row) => row.id}
        emptyMessage="No products found"
      />

      {/* Edit Modal */}
      <Modal
        isOpen={!!editProduct}
        onClose={() => setEditProduct(null)}
        title={`Edit: ${editProduct?.name ?? ''}`}
        size="md"
      >
        <div className="space-y-4">
          <Input
            label="Product Name"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
          />
          <Input
            label="Base Price (₹)"
            type="number"
            value={editPrice}
            onChange={(e) => setEditPrice(e.target.value)}
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button
              variant="ghost"
              size="sm"
              noMagnetic
              onClick={() => setEditProduct(null)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              noMagnetic
              isLoading={updateMutation.isPending}
              onClick={handleEditSave}
            >
              Save Changes
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
        title="Delete Product"
        size="sm"
      >
        <p className="text-[color:var(--color-text-secondary)]">
          Are you sure you want to delete this product? This action cannot be
          undone.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button
            variant="ghost"
            size="sm"
            noMagnetic
            onClick={() => setDeleteId(null)}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            noMagnetic
            isLoading={deleteMutation.isPending}
            onClick={() => {
              if (deleteId !== null) deleteMutation.mutate(deleteId);
            }}
          >
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}
