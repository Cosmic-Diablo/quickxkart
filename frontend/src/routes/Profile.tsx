import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useMe, useUpdateProfile, useAddresses, useDeleteAddress } from '@/hooks/useUser';
import { useLogout } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import { GlassCard } from '@/components/ui/GlassCard';
import { cn } from '@/lib/cn';
import type { User } from '@/types/user';

type Tab = 'personal' | 'addresses' | 'security';

interface ProfileFormValues {
  name: string;
  phone: string;
}

function PersonalInfo({ user }: { user: User }) {
  const update = useUpdateProfile();
  const { register, handleSubmit, formState } = useForm<ProfileFormValues>({
    defaultValues: { name: user.name, phone: user.phone ?? '' },
  });

  const submit = handleSubmit((values) => {
    if (!formState.isDirty) return;
    update.mutate({ name: values.name, phone: values.phone || null });
  });

  return (
    <form onSubmit={submit} className="flex max-w-md flex-col gap-4">
      <Input label="Email" defaultValue={user.email} disabled />
      <Input label="Name" {...register('name')} />
      <Input label="Phone" type="tel" {...register('phone')} />
      <Button
        type="submit"
        disabled={!formState.isDirty}
        isLoading={update.isPending}
      >
        Save Changes
      </Button>
    </form>
  );
}

function Addresses() {
  const { data: addresses, isLoading } = useAddresses();
  const remove = useDeleteAddress();

  if (isLoading) {
    return <Spinner />;
  }

  if (!addresses || addresses.length === 0) {
    return (
      <p className="text-[color:var(--color-text-muted)]">
        You don't have any saved addresses yet.
      </p>
    );
  }

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {addresses.map((addr) => (
        <li key={addr.id}>
          <GlassCard className="flex h-full flex-col gap-2 p-5">
            <div className="flex items-center justify-between">
              <p className="font-medium text-white">{addr.fullName}</p>
              {addr.isDefault && (
                <span className="text-label-mono text-[color:var(--color-gold-light)]">
                  Default
                </span>
              )}
            </div>
            <p className="text-sm text-[color:var(--color-text-secondary)]">
              {addr.line1}
              {addr.line2 ? `, ${addr.line2}` : ''} <br />
              {addr.city}, {addr.state} {addr.pincode}
            </p>
            <p className="text-xs text-[color:var(--color-text-muted)]">{addr.phone}</p>
            <div className="mt-auto pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => remove.mutate(addr.id)}
              >
                Remove
              </Button>
            </div>
          </GlassCard>
        </li>
      ))}
    </ul>
  );
}

function Security() {
  const logout = useLogout();
  return (
    <div className="flex max-w-md flex-col gap-4">
      <p className="text-[color:var(--color-text-secondary)]">
        Manage your account security here. Password change is coming soon.
      </p>
      <Button variant="danger" onClick={() => logout.mutate()} isLoading={logout.isPending}>
        Sign Out
      </Button>
    </div>
  );
}

export default function Profile() {
  const { data: user, isLoading } = useMe();
  const [tab, setTab] = useState<Tab>('personal');

  if (isLoading || !user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  const tabs: ReadonlyArray<{ key: Tab; label: string }> = [
    { key: 'personal', label: 'Personal Info' },
    { key: 'addresses', label: 'Address Book' },
    { key: 'security', label: 'Security' },
  ];

  return (
    <div className="container-q section-q">
      <header className="mb-10">
        <p className="text-label-mono text-[color:var(--color-gold)]">Account</p>
        <h1 className="font-[family-name:var(--font-editorial)] mt-2 text-3xl text-white md:text-5xl">
          Hello, {user.name}
        </h1>
      </header>

      <div className="grid gap-8 md:grid-cols-[220px_1fr]">
        <nav className="flex flex-col gap-1" aria-label="Profile sections">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={cn(
                'rounded-md px-4 py-2.5 text-left text-sm transition-colors',
                tab === t.key
                  ? 'bg-[color:var(--color-brand-magenta)]/15 text-white'
                  : 'text-[color:var(--color-text-secondary)] hover:bg-white/5 hover:text-white'
              )}
            >
              {t.label}
            </button>
          ))}

          {/* Quick links — mirror Amazon's account hub so Orders/Wishlist are
           *  always one click away from the profile. */}
          <div className="my-2 h-px bg-white/[0.06]" />
          <Link
            to="/orders"
            className="flex items-center justify-between rounded-md px-4 py-2.5 text-left text-sm text-[color:var(--color-text-secondary)] transition-colors hover:bg-white/5 hover:text-white"
          >
            My Orders
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M9 18l6-6-6-6" />
            </svg>
          </Link>
          <Link
            to="/wishlist"
            className="flex items-center justify-between rounded-md px-4 py-2.5 text-left text-sm text-[color:var(--color-text-secondary)] transition-colors hover:bg-white/5 hover:text-white"
          >
            Wishlist
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M9 18l6-6-6-6" />
            </svg>
          </Link>
        </nav>

        <div>
          {tab === 'personal' && <PersonalInfo user={user} />}
          {tab === 'addresses' && <Addresses />}
          {tab === 'security' && <Security />}
        </div>
      </div>
    </div>
  );
}
