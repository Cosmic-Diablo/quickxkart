import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { usersApi } from '@/api/users.api';
import { ordersApi, paymentsApi } from '@/api/orders.api';
import { queryKeys } from '@/hooks/queryKeys';
import { useCart } from '@/hooks/useCart';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/uiStore';
import { CartSummary } from '@/components/cart/CartSummary';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { openRazorpayCheckout } from '@/lib/razorpay';
import { getApiErrorMessage } from '@/api/client';
import type { Address, AddressInput } from '@/types/user';
import { cn } from '@/lib/cn';

const addressSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid Indian mobile (10 digits, starts 6-9)'),
  pincode: z.string().regex(/^[1-9]\d{5}$/, 'Invalid 6-digit pincode'),
  line1: z.string().min(5, 'Address line is required'),
  line2: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
});

type AddressFormValues = z.infer<typeof addressSchema>;

type Step = 'address' | 'review' | 'payment';

const STEPS: ReadonlyArray<{ key: Step; label: string }> = [
  { key: 'address', label: '1. Address' },
  { key: 'review', label: '2. Review' },
  { key: 'payment', label: '3. Payment' },
];

function StepIndicator({ current }: { current: Step }) {
  const idx = STEPS.findIndex((s) => s.key === current);
  return (
    <ol className="mb-10 flex items-center justify-between gap-3">
      {STEPS.map((s, i) => {
        const active = i === idx;
        const done = i < idx;
        return (
          <li
            key={s.key}
            className="flex flex-1 items-center gap-3"
            aria-current={active ? 'step' : undefined}
          >
            <span
              className={cn(
                'inline-flex h-8 w-8 items-center justify-center rounded-full border text-[12px] font-[family-name:var(--font-label)]',
                active
                  ? 'border-[color:var(--color-brand-magenta)] bg-[color:var(--color-brand-magenta)] text-white'
                  : done
                    ? 'border-[color:var(--color-success)]/60 bg-[color:var(--color-success)]/10 text-[color:var(--color-success)]'
                    : 'border-white/15 text-[color:var(--color-text-muted)]'
              )}
            >
              {done ? '✓' : i + 1}
            </span>
            <span
              className={cn(
                'hidden text-sm md:inline',
                active ? 'text-white' : 'text-[color:var(--color-text-muted)]'
              )}
            >
              {s.label}
            </span>
            {i < STEPS.length - 1 && (
              <span className="hidden h-px flex-1 bg-white/10 md:block" />
            )}
          </li>
        );
      })}
    </ol>
  );
}

function AddressForm({
  onSubmit,
  onCancel,
}: {
  onSubmit: (input: AddressInput) => void;
  onCancel: () => void;
}) {
  const [errors, setErrors] = useState<Partial<Record<keyof AddressFormValues, string>>>({});
  const { register, handleSubmit, formState } = useForm<AddressFormValues>();

  const submit = handleSubmit((values) => {
    const result = addressSchema.safeParse(values);
    if (!result.success) {
      const next: Partial<Record<keyof AddressFormValues, string>> = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof AddressFormValues;
        next[key] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    onSubmit(result.data);
  });

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Input
        label="Full Name"
        {...register('fullName')}
        error={errors.fullName ?? formState.errors.fullName?.message}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <Input
          label="Phone"
          type="tel"
          {...register('phone')}
          error={errors.phone ?? formState.errors.phone?.message}
        />
        <Input
          label="Pincode"
          {...register('pincode')}
          error={errors.pincode ?? formState.errors.pincode?.message}
        />
      </div>
      <Input
        label="Address Line 1"
        {...register('line1')}
        error={errors.line1 ?? formState.errors.line1?.message}
      />
      <Input label="Address Line 2 (optional)" {...register('line2')} />
      <div className="grid gap-4 md:grid-cols-2">
        <Input
          label="City"
          {...register('city')}
          error={errors.city ?? formState.errors.city?.message}
        />
        <Input
          label="State"
          {...register('state')}
          error={errors.state ?? formState.errors.state?.message}
        />
      </div>
      <div className="mt-2 flex gap-3">
        <Button type="submit">Save Address</Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

export default function Checkout() {
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data: cart, isLoading: cartLoading } = useCart();
  const queryClient = useQueryClient();

  const [step, setStep] = useState<Step>('address');
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'RAZORPAY' | 'COD'>('RAZORPAY');

  const { data: addresses, isLoading: addrLoading } = useQuery({
    queryKey: queryKeys.user.addresses,
    queryFn: () => usersApi.listAddresses(),
    enabled: isAuthenticated,
  });

  // Auto-select default or first address
  useEffect(() => {
    if (addresses && addresses.length > 0 && selectedAddressId === null) {
      const def = addresses.find((a) => a.isDefault) ?? addresses[0];
      if (def) setSelectedAddressId(def.id);
    }
  }, [addresses, selectedAddressId]);

  const createAddress = useMutation({
    mutationFn: (input: AddressInput) => usersApi.createAddress(input),
    onSuccess: (addr: Address) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.user.addresses });
      setSelectedAddressId(addr.id);
      setShowAddressModal(false);
      toast.success('Address saved');
    },
    onError: (err) => toast.error('Could not save address', getApiErrorMessage(err)),
  });

  const placeOrder = useMutation({
    mutationFn: (payMethod: 'RAZORPAY' | 'COD') =>
      ordersApi.placeOrder({
        addressId: selectedAddressId!,
        paymentProvider: payMethod,
      }),
  });

  const handleConfirmPay = async () => {
    if (!selectedAddressId) return;
    try {
      const order = await placeOrder.mutateAsync(paymentMethod);
      
      if (paymentMethod === 'COD') {
        toast.success('Order placed successfully!', 'Your Cash on Delivery order has been confirmed.');
        queryClient.invalidateQueries({ queryKey: queryKeys.cart });
        navigate(`/order-success/${order.id}`);
        return;
      }

      const payOrder = await paymentsApi.createPaymentOrder({ orderId: order.id });

      await openRazorpayCheckout({
        amount: payOrder.amount,
        order_id: payOrder.razorpayOrderId,
        name: 'QuickXKart',
        description: `Order #${order.id}`,
        onSuccess: async (resp) => {
          await paymentsApi.verifyPayment({
            orderId: order.id,
            razorpayOrderId: resp.razorpay_order_id,
            razorpayPaymentId: resp.razorpay_payment_id,
            razorpaySignature: resp.razorpay_signature,
          });
          queryClient.invalidateQueries({ queryKey: queryKeys.cart });
          navigate(`/order-success/${order.id}`);
        },
        onDismiss: () => {
          toast.warning('Payment cancelled', 'Your order is awaiting payment.');
        },
      });
    } catch (err) {
      toast.error('Could not complete order', getApiErrorMessage(err));
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container-q section-q text-center">
        <p className="text-[color:var(--color-text-secondary)]">
          Please login to checkout.
        </p>
      </div>
    );
  }

  if (cartLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="container-q section-q text-center">
        <h1 className="font-[family-name:var(--font-editorial)] text-3xl text-white">
          Cart is empty
        </h1>
        <p className="mt-3 text-[color:var(--color-text-secondary)]">
          Add items to your cart before checking out.
        </p>
      </div>
    );
  }

  return (
    <div className="container-q section-q">
      <header className="mb-8">
        <p className="text-label-mono text-[color:var(--color-gold)]">Checkout</p>
        <h1 className="font-[family-name:var(--font-editorial)] mt-2 text-3xl text-white md:text-5xl">
          Complete Your Order
        </h1>
      </header>

      <StepIndicator current={step} />

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-6">
          <AnimatePresence mode="wait">
            {step === 'address' && (
              <motion.div
                key="address"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <h2 className="font-[family-name:var(--font-editorial)] text-xl text-white">
                  Shipping Address
                </h2>
                {addrLoading ? (
                  <div className="mt-6 flex justify-center">
                    <Spinner />
                  </div>
                ) : !addresses || addresses.length === 0 ? (
                  <div className="mt-6 rounded-md border border-dashed border-white/10 p-6 text-center">
                    <p className="text-[color:var(--color-text-secondary)]">
                      You don't have a saved address yet.
                    </p>
                    <Button
                      onClick={() => setShowAddressModal(true)}
                      className="mt-4"
                    >
                      Add Address
                    </Button>
                  </div>
                ) : (
                  <ul className="mt-6 flex flex-col gap-3">
                    {addresses.map((addr) => {
                      const active = addr.id === selectedAddressId;
                      return (
                        <li key={addr.id}>
                          <button
                            type="button"
                            onClick={() => setSelectedAddressId(addr.id)}
                            className={cn(
                              'w-full rounded-md border p-4 text-left transition-colors',
                              active
                                ? 'border-[color:var(--color-brand-magenta)] bg-[color:var(--color-brand-magenta)]/5'
                                : 'border-white/10 hover:border-white/20'
                            )}
                          >
                            <p className="font-medium text-white">{addr.fullName}</p>
                            <p className="text-sm text-[color:var(--color-text-secondary)]">
                              {addr.line1}
                              {addr.line2 ? `, ${addr.line2}` : ''} <br />
                              {addr.city}, {addr.state} {addr.pincode}
                            </p>
                            <p className="mt-1 text-xs text-[color:var(--color-text-muted)]">
                              {addr.phone}
                            </p>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Button
                    variant="secondary"
                    onClick={() => setShowAddressModal(true)}
                  >
                    + Add New Address
                  </Button>
                  <Button
                    onClick={() => setStep('review')}
                    disabled={!selectedAddressId}
                    className="ml-auto"
                  >
                    Continue to Review
                  </Button>
                </div>
              </motion.div>
            )}

            {step === 'review' && (
              <motion.div
                key="review"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <h2 className="font-[family-name:var(--font-editorial)] text-xl text-white">
                  Review Your Order
                </h2>
                <ul className="mt-4 flex flex-col gap-3">
                  {cart.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between border-b border-white/[0.06] pb-3 last:border-0"
                    >
                      <div>
                        <p className="text-[14px] text-white">{item.product.name}</p>
                        <p className="text-xs text-[color:var(--color-text-muted)]">
                          size: {item.variant.size} · color: {item.variant.color} · qty {item.quantity}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex justify-between">
                  <Button variant="ghost" onClick={() => setStep('address')}>
                    ← Back
                  </Button>
                  <Button onClick={() => setStep('payment')}>
                    Continue to Payment
                  </Button>
                </div>
              </motion.div>
            )}

            {step === 'payment' && (
              <motion.div
                key="payment"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <h2 className="font-[family-name:var(--font-editorial)] text-xl text-white">
                  Select Payment Method
                </h2>
                
                <div className="mt-6 flex flex-col gap-4">
                  {/* Prepaid Razorpay Option */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('RAZORPAY')}
                    className={cn(
                      'flex items-start gap-4 rounded-lg border p-5 text-left transition-all',
                      paymentMethod === 'RAZORPAY'
                        ? 'border-[color:var(--color-brand-magenta)] bg-[color:var(--color-brand-magenta)]/5'
                        : 'border-white/10 hover:border-white/20 hover:bg-white/[0.02]'
                    )}
                  >
                    <div className={cn(
                      'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border',
                      paymentMethod === 'RAZORPAY'
                        ? 'border-[color:var(--color-brand-magenta)] bg-[color:var(--color-brand-magenta)]'
                        : 'border-white/30'
                    )}>
                      {paymentMethod === 'RAZORPAY' && (
                        <span className="h-2 w-2 rounded-full bg-white" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-white">Pay Online (Prepaid)</span>
                        <span className="rounded bg-[color:var(--color-brand-magenta)]/15 px-2 py-0.5 text-[10px] font-medium tracking-wider text-[color:var(--color-brand-magenta-light)] uppercase">Fastest</span>
                      </div>
                      <p className="mt-1 text-[13px] text-[color:var(--color-text-secondary)] leading-relaxed">
                        Pay securely using UPI, Credit/Debit Cards, Netbanking, or popular Mobile Wallets via Razorpay.
                      </p>
                      <div className="mt-3 flex gap-2">
                        <span className="rounded border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-[color:var(--color-text-muted)]">UPI</span>
                        <span className="rounded border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-[color:var(--color-text-muted)]">Cards</span>
                        <span className="rounded border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-[color:var(--color-text-muted)]">Netbanking</span>
                      </div>
                    </div>
                  </button>

                  {/* Cash on Delivery Option */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('COD')}
                    className={cn(
                      'flex items-start gap-4 rounded-lg border p-5 text-left transition-all',
                      paymentMethod === 'COD'
                        ? 'border-[color:var(--color-brand-magenta)] bg-[color:var(--color-brand-magenta)]/5'
                        : 'border-white/10 hover:border-white/20 hover:bg-white/[0.02]'
                    )}
                  >
                    <div className={cn(
                      'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border',
                      paymentMethod === 'COD'
                        ? 'border-[color:var(--color-brand-magenta)] bg-[color:var(--color-brand-magenta)]'
                        : 'border-white/30'
                    )}>
                      {paymentMethod === 'COD' && (
                        <span className="h-2 w-2 rounded-full bg-white" />
                      )}
                    </div>
                    <div className="flex-1">
                      <span className="font-semibold text-white">Cash on Delivery (COD)</span>
                      <p className="mt-1 text-[13px] text-[color:var(--color-text-secondary)] leading-relaxed">
                        Pay with cash right at your doorstep upon delivery. No online payment required to place the order.
                      </p>
                      <div className="mt-2 text-[11px] text-[color:var(--color-brand-magenta-light)] font-medium">
                        ✓ 100% Secure &amp; COD Available across India
                      </div>
                    </div>
                  </button>
                </div>

                <div className="mt-8 flex justify-between">
                  <Button variant="ghost" onClick={() => setStep('review')}>
                    ← Back
                  </Button>
                  <Button
                    onClick={handleConfirmPay}
                    isLoading={placeOrder.isPending}
                  >
                    {paymentMethod === 'COD' ? 'Place COD Order' : 'Confirm & Pay'}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div>
          <div className="sticky top-[88px]">
            <CartSummary summary={cart} hideCheckoutCta />
          </div>
        </div>
      </div>

      {/* Address modal */}
      <Modal
        isOpen={showAddressModal}
        onClose={() => setShowAddressModal(false)}
        title="Add New Address"
        size="md"
      >
        <AddressForm
          onSubmit={(input) => createAddress.mutate(input)}
          onCancel={() => setShowAddressModal(false)}
        />
      </Modal>
    </div>
  );
}
