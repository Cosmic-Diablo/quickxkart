import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { gsap } from '@/lib/gsap';
import { prefersReducedMotion } from '@/lib/lenis';
import { useRegister } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/authStore';
import { ParticleField } from '@/components/three/ParticleField';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';

const schema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email'),
    password: z
      .string()
      .min(8, 'At least 8 characters')
      .regex(/(?=.*[A-Z])(?=.*\d)/, 'Must include an uppercase letter and a digit'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords must match',
  });

type FormValues = z.infer<typeof schema>;

export default function Register() {
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const reg = useRegister();
  const formRef = useRef<HTMLFormElement | null>(null);

  const { register, handleSubmit, formState, setError } = useForm<FormValues>();

  useEffect(() => {
    if (isAuthenticated) navigate('/', { replace: true });
  }, [isAuthenticated, navigate]);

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

  const onSubmit = handleSubmit((values) => {
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FormValues;
        setError(key, { message: issue.message });
      }
      return;
    }
    reg.mutate(
      {
        email: parsed.data.email,
        password: parsed.data.password,
        name: parsed.data.name,
      },
      {
        onSuccess: () =>
          navigate(`/verify-email?email=${encodeURIComponent(parsed.data.email)}`),
      }
    );
  });

  return (
    <div className="relative grid min-h-[100svh] -mt-[72px] grid-cols-1 lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <ParticleField />
        <div className="container-q relative z-10 flex h-full flex-col justify-center pt-[72px]">
          <p className="text-label-mono text-[color:var(--color-gold-light)]">
            Join the Edit
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-6xl uppercase tracking-tight text-white">
            New looks,
            <br />
            every week.
          </h1>
          <p className="mt-6 max-w-[480px] text-[color:var(--color-text-secondary)]">
            Members get early access to drops, festival capsules, and members-
            only pricing.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-4 pt-[88px] pb-12 lg:px-8">
        <GlassCard className="w-full max-w-md p-8">
          <header className="mb-8">
            <h2 className="font-[family-name:var(--font-editorial)] text-2xl text-white">
              Create account
            </h2>
            <p className="mt-1 text-sm text-[color:var(--color-text-secondary)]">
              Already a member?{' '}
              <Link
                to="/login"
                className="text-[color:var(--color-brand-magenta-light)] underline-offset-4 hover:underline"
              >
                Sign in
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
                label="Full Name"
                autoComplete="name"
                {...register('name')}
                error={formState.errors.name?.message}
              />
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
                autoComplete="new-password"
                hint="At least 8 chars, with an uppercase letter and a digit"
                {...register('password')}
                error={formState.errors.password?.message}
              />
            </div>
            <div className="auth-field">
              <Input
                label="Confirm Password"
                type="password"
                autoComplete="new-password"
                {...register('confirmPassword')}
                error={formState.errors.confirmPassword?.message}
              />
            </div>
            <div className="auth-field mt-2">
              <Button type="submit" block size="lg" isLoading={reg.isPending}>
                Create Account
              </Button>
            </div>
          </form>
        </GlassCard>
      </div>
    </div>
  );
}
