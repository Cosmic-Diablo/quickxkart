import { useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { gsap } from '@/lib/gsap';
import { prefersReducedMotion } from '@/lib/lenis';
import { useLogin } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/authStore';
import { getApiErrorCode } from '@/api/client';
import { toast } from '@/store/uiStore';
import { ParticleField } from '@/components/three/ParticleField';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Checkbox } from '@/components/ui/Checkbox';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';

const schema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  rememberMe: z.boolean().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function Login() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const login = useLogin();
  const formRef = useRef<HTMLFormElement | null>(null);

  const { register, handleSubmit, formState } = useForm<FormValues>({
    defaultValues: { email: params.get('email') ?? '' },
  });

  useEffect(() => {
    if (isAuthenticated) {
      const redirectTo = params.get('redirectTo') ?? params.get('next') ?? '/';
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, params]);

  // Show a confirmation when arriving from a successful email verification.
  useEffect(() => {
    if (params.get('verified') === '1') {
      toast.success('Email verified', 'You can now sign in.');
    }
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const form = formRef.current;
    if (!form) return;
    const ctx = gsap.context(() => {
      gsap.from('.auth-field', {
        y: 20,
        opacity: 0,
        stagger: 0.05,
        duration: 0.4,
        ease: 'power2.out',
      });
    }, form);
    return () => ctx.revert();
  }, []);

  const onSubmit = handleSubmit(async (values) => {
    const result = schema.safeParse(values);
    if (!result.success) return;
    login.mutate(
      { email: result.data.email, password: result.data.password },
      {
        onError: (err) => {
          // Unverified accounts can't log in — route them to finish verification.
          if (getApiErrorCode(err) === 'EMAIL_NOT_VERIFIED') {
            navigate(`/verify-email?email=${encodeURIComponent(result.data.email)}`);
          }
        },
      }
    );
  });

  return (
    <div className="relative grid min-h-[100svh] -mt-[72px] grid-cols-1 lg:grid-cols-2">
      {/* Left brand panel */}
      <div className="relative hidden overflow-hidden lg:block">
        <ParticleField />
        <div className="container-q relative z-10 flex h-full flex-col justify-center pt-[72px]">
          <p className="text-label-mono text-[color:var(--color-gold-light)]">
            Welcome Back
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-6xl uppercase tracking-tight text-white">
            Wear the
            <br />
            statement.
          </h1>
          <p className="mt-6 max-w-[480px] text-[color:var(--color-text-secondary)]">
            Pick up where you left off. Your wishlist, cart and saved looks are
            all waiting inside.
          </p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex items-center justify-center px-4 pt-[88px] pb-12 lg:px-8">
        <GlassCard className="w-full max-w-md p-8">
          <header className="mb-8">
            <h2 className="font-[family-name:var(--font-editorial)] text-2xl text-white">
              Sign in
            </h2>
            <p className="mt-1 text-sm text-[color:var(--color-text-secondary)]">
              New to QuickXKart?{' '}
              <Link
                to="/register"
                className="text-[color:var(--color-brand-magenta-light)] underline-offset-4 hover:underline"
              >
                Create an account
              </Link>
            </p>
          </header>

          <form ref={formRef} onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
            <div className="auth-field">
              <GoogleSignInButton />
              <div className="mt-4 flex items-center gap-3">
                <span className="h-px flex-1 bg-white/10" />
                <span className="text-xs uppercase tracking-wider text-[color:var(--color-text-secondary)]">
                  or
                </span>
                <span className="h-px flex-1 bg-white/10" />
              </div>
            </div>
            <div className="auth-field">
              <Input
                label="Email"
                type="email"
                autoComplete="email"
                {...register('email')}
                error={formState.errors.email?.message}
              />
            </div>
            <div className="auth-field">
              <Input
                label="Password"
                type="password"
                autoComplete="current-password"
                {...register('password')}
                error={formState.errors.password?.message}
              />
            </div>
            <div className="auth-field flex items-center justify-between">
              <Checkbox label="Remember me" {...register('rememberMe')} />
              <Link
                to="/forgot-password"
                className="text-sm text-[color:var(--color-text-secondary)] hover:text-white"
              >
                Forgot?
              </Link>
            </div>
            <div className="auth-field mt-2">
              <Button type="submit" block size="lg" isLoading={login.isPending}>
                Sign In
              </Button>
            </div>
          </form>
        </GlassCard>
      </div>
    </div>
  );
}
