import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useCart } from '@/hooks/useCart';
import { useAuthStore } from '@/store/authStore';
import { CartItem } from '@/components/cart/CartItem';
import { CartSummary } from '@/components/cart/CartSummary';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';

export default function Cart() {
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data, isLoading } = useCart();

  if (!isAuthenticated) {
    return (
      <div className="container-q section-q text-center">
        <h1 className="font-[family-name:var(--font-editorial)] text-3xl text-white">
          Your Cart
        </h1>
        <p className="mt-4 text-[color:var(--color-text-secondary)]">
          Please login to view your cart.
        </p>
        <Link to="/login?redirectTo=%2Fcart" className="mt-6 inline-block">
          <Button>Login</Button>
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  const items = data?.items ?? [];
  const isEmpty = items.length === 0;

  if (isEmpty || !data) {
    return (
      <div className="container-q section-q flex min-h-[60vh] flex-col items-center justify-center gap-6 text-center">
        <span aria-hidden className="text-7xl">🛍️</span>
        <h1 className="font-[family-name:var(--font-editorial)] text-3xl text-white">
          Your cart is empty
        </h1>
        <p className="max-w-md text-[color:var(--color-text-secondary)]">
          Discover our latest drops, festival edits and best-selling pieces.
        </p>
        <Link to="/products">
          <Button size="lg">Continue Shopping</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container-q section-q">
      <header className="mb-10">
        <p className="text-label-mono text-[color:var(--color-gold)]">Cart</p>
        <h1 className="font-[family-name:var(--font-editorial)] mt-2 text-3xl text-white md:text-5xl">
          Your Bag ({data.totalItems})
        </h1>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <ul className="flex flex-col">
          <AnimatePresence initial={false}>
            {items.map((item) => (
              <CartItem key={item.id} item={item} variant="full" />
            ))}
          </AnimatePresence>
        </ul>

        <div>
          <div className="sticky top-[88px]">
            <CartSummary
              summary={data}
              onCheckout={() => navigate('/checkout')}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
