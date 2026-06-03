import { useEffect, useState, type FormEvent } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/api/admin.api';
import type { CreateUserInput, UpdateUserInput } from '@/api/admin.api';
import { queryKeys } from '@/hooks/queryKeys';
import { getApiErrorMessage } from '@/api/client';
import { formatDate } from '@/lib/formatters';
import { cn } from '@/lib/cn';
import { toast } from '@/store/uiStore';
import { DataTable, AddressForm, type Column } from '@/components/admin';
import { Modal } from '@/components/ui/Modal';
import { Drawer } from '@/components/ui/Drawer';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Checkbox } from '@/components/ui/Checkbox';
import { Spinner } from '@/components/ui/Spinner';
import type { Address, AddressInput, User, UserRole } from '@/types/user';

const ROLE_FILTER_OPTIONS: ReadonlyArray<{ value: string; label: string }> = [
  { value: '', label: 'All Roles' },
  { value: 'CUSTOMER', label: 'Customers' },
  { value: 'ADMIN', label: 'Admins' },
];

const ROLE_FORM_OPTIONS: ReadonlyArray<{ value: string; label: string }> = [
  { value: 'CUSTOMER', label: 'Customer' },
  { value: 'ADMIN', label: 'Admin' },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[6-9]\d{9}$/;

function useDebouncedValue<T>(value: T, delay = 350): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────

export default function AdminUsers() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebouncedValue(search.trim());

  // Reset to page 1 whenever the filter set changes.
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, roleFilter]);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: queryKeys.admin.users(debouncedSearch, roleFilter, page),
    queryFn: () =>
      adminApi.listUsers({
        q: debouncedSearch || undefined,
        role: (roleFilter || undefined) as UserRole | undefined,
        page,
        limit: 20,
      }),
  });

  // Modal / drawer state.
  const [createOpen, setCreateOpen] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [deleteUser, setDeleteUser] = useState<User | null>(null);
  const [addressUser, setAddressUser] = useState<User | null>(null);

  const columns: Column<User>[] = [
    {
      key: 'name',
      header: 'Name',
      sortValue: (u) => u.name,
      render: (u) => <span className="font-medium text-white">{u.name}</span>,
    },
    {
      key: 'email',
      header: 'Email',
      sortValue: (u) => u.email,
      render: (u) => <span className="text-[color:var(--color-text-secondary)]">{u.email}</span>,
    },
    {
      key: 'phone',
      header: 'Phone',
      sortValue: (u) => u.phone ?? '',
      render: (u) =>
        u.phone ? (
          <span className="text-[color:var(--color-text-secondary)]">{u.phone}</span>
        ) : (
          <span className="text-[color:var(--color-text-muted)]">—</span>
        ),
    },
    {
      key: 'role',
      header: 'Role',
      sortValue: (u) => u.role,
      render: (u) => (
        <Badge variant={u.role === 'ADMIN' ? 'gold' : 'navy'} pill>
          {u.role === 'ADMIN' ? 'Admin' : 'Customer'}
        </Badge>
      ),
    },
    {
      key: 'verified',
      header: 'Status',
      sortValue: (u) => (u.isVerified ? 1 : 0),
      render: (u) => (
        <Badge variant={u.isVerified ? 'success' : 'warning'} pill>
          {u.isVerified ? 'Verified' : 'Unverified'}
        </Badge>
      ),
    },
    {
      key: 'joined',
      header: 'Joined',
      sortValue: (u) => new Date(u.createdAt).getTime(),
      render: (u) => (
        <span className="text-[color:var(--color-text-muted)]">{formatDate(u.createdAt)}</span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      disableSort: true,
      align: 'right',
      render: (u) => (
        <div className="flex items-center justify-end gap-2">
          <RowAction label="Edit" onClick={() => setEditUser(u)} icon={<EditIcon />} />
          <RowAction
            label="Addresses"
            onClick={() => setAddressUser(u)}
            icon={<PinIcon />}
          />
          <RowAction
            label="Delete"
            danger
            onClick={() => setDeleteUser(u)}
            icon={<TrashIcon />}
          />
        </div>
      ),
    },
  ];

  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-editorial)] text-2xl font-semibold text-white">
            Users
          </h1>
          <p className="mt-1 text-[14px] text-[color:var(--color-text-secondary)]">
            {pagination?.total ?? 0} account{(pagination?.total ?? 0) === 1 ? '' : 's'} · manage
            profiles, addresses &amp; access
          </p>
        </div>
        <Button size="md" noMagnetic leftIcon={<PlusIcon />} onClick={() => setCreateOpen(true)}>
          Create User
        </Button>
      </div>

      {/* Toolbar — glass panel with subtle neon edge */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[color:var(--color-brand-magenta)]/15 bg-[color:var(--color-bg-surface)]/80 p-3 backdrop-blur-md">
        <div className="relative min-w-[240px] flex-1">
          <Input
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<SearchIcon />}
            aria-label="Search users"
          />
        </div>
        <div className="w-44">
          <Select
            options={ROLE_FILTER_OPTIONS}
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            aria-label="Filter by role"
          />
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex justify-center py-32">
          <Spinner size="lg" label="Loading users" />
        </div>
      ) : (
        <div className={cn('transition-opacity', isFetching && 'opacity-60')}>
          <DataTable
            columns={columns}
            data={data?.items ?? []}
            rowKey={(u) => u.id}
            emptyMessage="No users match your filters"
          />
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-[13px] text-[color:var(--color-text-muted)]">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="glass"
              size="sm"
              noMagnetic
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="glass"
              size="sm"
              noMagnetic
              disabled={!pagination.nextPage}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Create */}
      {createOpen && <UserFormModal mode="create" onClose={() => setCreateOpen(false)} />}

      {/* Edit */}
      {editUser && (
        <UserFormModal mode="edit" user={editUser} onClose={() => setEditUser(null)} />
      )}

      {/* Delete */}
      {deleteUser && (
        <DeleteUserModal user={deleteUser} onClose={() => setDeleteUser(null)} />
      )}

      {/* Addresses */}
      <AddressManager user={addressUser} onClose={() => setAddressUser(null)} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Row action button
// ─────────────────────────────────────────────────────────────────────────────

function RowAction({
  label,
  icon,
  onClick,
  danger = false,
}: {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[12px] font-medium transition-colors',
        danger
          ? 'border-[color:var(--color-error)]/30 text-[color:var(--color-error)] hover:bg-[color:var(--color-error)]/10'
          : 'border-white/10 text-[color:var(--color-text-secondary)] hover:border-[color:var(--color-brand-magenta)]/40 hover:text-white'
      )}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Create / Edit user modal
// ─────────────────────────────────────────────────────────────────────────────

interface UserFormState {
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  password: string;
  isVerified: boolean;
}

type UserFormErrors = Partial<Record<keyof UserFormState, string>>;

function UserFormModal({
  mode,
  user,
  onClose,
}: {
  mode: 'create' | 'edit';
  user?: User;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<UserFormState>({
    name: user?.name ?? '',
    email: user?.email ?? '',
    phone: user?.phone ?? '',
    role: user?.role ?? 'CUSTOMER',
    password: '',
    isVerified: user?.isVerified ?? true,
  });
  const [errors, setErrors] = useState<UserFormErrors>({});

  const set = <K extends keyof UserFormState>(key: K, value: UserFormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard });
  };

  const createMut = useMutation({
    mutationFn: (payload: CreateUserInput) => adminApi.createUser(payload),
    onSuccess: () => {
      toast.success('User created');
      invalidate();
      onClose();
    },
    onError: (err) => toast.error('Create failed', getApiErrorMessage(err)),
  });

  const updateMut = useMutation({
    mutationFn: (payload: UpdateUserInput) => adminApi.updateUser(user!.id, payload),
    onSuccess: () => {
      toast.success('User updated');
      invalidate();
      onClose();
    },
    onError: (err) => toast.error('Update failed', getApiErrorMessage(err)),
  });

  const isPending = createMut.isPending || updateMut.isPending;

  const validate = (): boolean => {
    const next: UserFormErrors = {};
    if (form.name.trim().length < 2) next.name = 'Name is required';
    if (!EMAIL_RE.test(form.email.trim())) next.email = 'Enter a valid email';
    if (form.phone && !PHONE_RE.test(form.phone)) next.phone = 'Enter a valid 10-digit mobile number';
    if (mode === 'create' && form.password.length < 8)
      next.password = 'Password must be at least 8 characters';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (mode === 'create') {
      createMut.mutate({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone ? form.phone : null,
        role: form.role,
        password: form.password,
        isVerified: form.isVerified,
      });
    } else {
      updateMut.mutate({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone ? form.phone : null,
        role: form.role,
        isVerified: form.isVerified,
      });
    }
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={mode === 'create' ? 'Create User' : 'Edit Profile'}
      description={
        mode === 'create'
          ? 'Add a new account to the store.'
          : `Update ${user?.name}'s profile and access.`
      }
      size="md"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Full Name"
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            error={errors.name}
            autoComplete="name"
          />
          <Input
            label="Phone (optional)"
            value={form.phone}
            onChange={(e) => set('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
            error={errors.phone}
            inputMode="numeric"
            autoComplete="tel"
          />
        </div>

        <Input
          label="Email"
          type="email"
          value={form.email}
          onChange={(e) => set('email', e.target.value)}
          error={errors.email}
          autoComplete="email"
        />

        {mode === 'create' && (
          <Input
            label="Password"
            type="password"
            value={form.password}
            onChange={(e) => set('password', e.target.value)}
            error={errors.password}
            hint="Minimum 8 characters"
            autoComplete="new-password"
          />
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Role"
            options={ROLE_FORM_OPTIONS}
            value={form.role}
            onChange={(e) => set('role', e.target.value as UserRole)}
          />
          <div className="flex items-end pb-3">
            <Checkbox
              label="Email verified"
              checked={form.isVerified}
              onChange={(e) => set('isVerified', e.target.checked)}
            />
          </div>
        </div>

        <div className="mt-2 flex items-center justify-end gap-3">
          <Button type="button" variant="ghost" size="md" noMagnetic onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="md" noMagnetic isLoading={isPending}>
            {mode === 'create' ? 'Create User' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Delete user confirmation
// ─────────────────────────────────────────────────────────────────────────────

function DeleteUserModal({ user, onClose }: { user: User; onClose: () => void }) {
  const queryClient = useQueryClient();
  const deleteMut = useMutation({
    mutationFn: () => adminApi.deleteUser(user.id),
    onSuccess: () => {
      toast.success('Account deleted');
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard });
      onClose();
    },
    onError: (err) => toast.error('Delete failed', getApiErrorMessage(err)),
  });

  return (
    <Modal isOpen onClose={onClose} title="Delete Account" size="sm">
      <div className="flex flex-col gap-5">
        <p className="text-[14px] text-[color:var(--color-text-secondary)]">
          Soft-delete <span className="font-medium text-white">{user.name}</span> (
          {user.email})? Their sessions are revoked and personal data is scrubbed. Orders are kept
          for records. This cannot be undone.
        </p>
        <div className="flex items-center justify-end gap-3">
          <Button type="button" variant="ghost" size="md" noMagnetic onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            size="md"
            noMagnetic
            isLoading={deleteMut.isPending}
            onClick={() => deleteMut.mutate()}
          >
            Delete Account
          </Button>
        </div>
      </div>
    </Modal>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Address manager drawer
// ─────────────────────────────────────────────────────────────────────────────

function AddressManager({ user, onClose }: { user: User | null; onClose: () => void }) {
  return (
    <Drawer
      isOpen={!!user}
      onClose={onClose}
      ariaLabel="Manage addresses"
      size="w-[min(560px,100vw)]"
    >
      {user && <AddressManagerBody key={user.id} user={user} onClose={onClose} />}
    </Drawer>
  );
}

type AddressMode =
  | { kind: 'list' }
  | { kind: 'add' }
  | { kind: 'edit'; address: Address };

function AddressManagerBody({ user, onClose }: { user: User; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<AddressMode>({ kind: 'list' });
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const { data: addresses, isLoading } = useQuery({
    queryKey: queryKeys.admin.userAddresses(user.id),
    queryFn: () => adminApi.listUserAddresses(user.id),
  });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.userAddresses(user.id) });

  const createMut = useMutation({
    mutationFn: (payload: AddressInput) => adminApi.createUserAddress(user.id, payload),
    onSuccess: () => {
      toast.success('Address added');
      invalidate();
      setMode({ kind: 'list' });
    },
    onError: (err) => toast.error('Add failed', getApiErrorMessage(err)),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<AddressInput> }) =>
      adminApi.updateUserAddress(user.id, id, payload),
    onSuccess: () => {
      toast.success('Address updated');
      invalidate();
      setMode({ kind: 'list' });
    },
    onError: (err) => toast.error('Update failed', getApiErrorMessage(err)),
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => adminApi.deleteUserAddress(user.id, id),
    onSuccess: () => {
      toast.success('Address removed');
      invalidate();
      setConfirmDeleteId(null);
    },
    onError: (err) => toast.error('Delete failed', getApiErrorMessage(err)),
  });

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <header className="flex items-start justify-between gap-4 border-b border-white/10 p-6">
        <div>
          <h2 className="font-[family-name:var(--font-editorial)] text-xl font-semibold text-white">
            Addresses
          </h2>
          <p className="mt-1 text-[13px] text-[color:var(--color-text-secondary)]">
            {user.name} · {user.email}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="-m-2 rounded-md p-2 text-[color:var(--color-text-secondary)] transition-colors hover:bg-white/10 hover:text-white"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </header>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-6">
        {mode.kind === 'add' && (
          <div className="space-y-4">
            <h3 className="text-[13px] font-[family-name:var(--font-label)] uppercase tracking-[0.12em] text-[color:var(--color-text-muted)]">
              New Address
            </h3>
            <AddressForm
              showIsDefault
              submitLabel="Add Address"
              isPending={createMut.isPending}
              onCancel={() => setMode({ kind: 'list' })}
              onSubmit={(values) => createMut.mutate(values)}
            />
          </div>
        )}

        {mode.kind === 'edit' && (
          <div className="space-y-4">
            <h3 className="text-[13px] font-[family-name:var(--font-label)] uppercase tracking-[0.12em] text-[color:var(--color-text-muted)]">
              Edit Address
            </h3>
            <AddressForm
              showIsDefault
              initial={mode.address}
              submitLabel="Save Address"
              isPending={updateMut.isPending}
              onCancel={() => setMode({ kind: 'list' })}
              onSubmit={(values) => updateMut.mutate({ id: mode.address.id, payload: values })}
            />
          </div>
        )}

        {mode.kind === 'list' && (
          <div className="space-y-4">
            <Button
              variant="glass"
              size="sm"
              noMagnetic
              block
              leftIcon={<PlusIcon />}
              onClick={() => setMode({ kind: 'add' })}
            >
              Add New Address
            </Button>

            {isLoading ? (
              <div className="flex justify-center py-12">
                <Spinner label="Loading addresses" />
              </div>
            ) : !addresses || addresses.length === 0 ? (
              <p className="py-12 text-center text-[14px] text-[color:var(--color-text-muted)]">
                No saved addresses yet.
              </p>
            ) : (
              <ul className="space-y-3">
                {addresses.map((addr) => (
                  <li
                    key={addr.id}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-white">{addr.fullName}</span>
                          {addr.label && (
                            <Badge variant="default" pill>
                              {addr.label}
                            </Badge>
                          )}
                          <Badge variant="navy" pill>
                            {addr.type}
                          </Badge>
                          {addr.isDefault && (
                            <Badge variant="magenta" pill>
                              Default
                            </Badge>
                          )}
                        </div>
                        <p className="mt-1.5 text-[13px] leading-relaxed text-[color:var(--color-text-secondary)]">
                          {addr.line1}
                          {addr.line2 ? `, ${addr.line2}` : ''}
                          <br />
                          {addr.city}, {addr.state} {addr.pincode}
                          <br />
                          <span className="text-[color:var(--color-text-muted)]">
                            {addr.phone}
                          </span>
                        </p>
                      </div>
                    </div>

                    {confirmDeleteId === addr.id ? (
                      <div className="mt-3 flex items-center justify-end gap-2 border-t border-white/10 pt-3">
                        <span className="mr-auto text-[13px] text-[color:var(--color-text-secondary)]">
                          Delete this address?
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          noMagnetic
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          noMagnetic
                          isLoading={deleteMut.isPending}
                          onClick={() => deleteMut.mutate(addr.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    ) : (
                      <div className="mt-3 flex items-center justify-end gap-2 border-t border-white/10 pt-3">
                        <Button
                          variant="ghost"
                          size="sm"
                          noMagnetic
                          onClick={() => setMode({ kind: 'edit', address: addr })}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          noMagnetic
                          onClick={() => setConfirmDeleteId(addr.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Inline icons ─────────────────────────────────────────────────────────────

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  );
}
