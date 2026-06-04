import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { gsap } from '@/lib/gsap';
import { prefersReducedMotion } from '@/lib/lenis';
import { useForgotPassword } from '@/hooks/useAuth';
import { ParticleField } from '@/components/three/ParticleField';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

const schema = z.object({
  email: z.string().email('Please enter a valid email'),
});

type FormValues = z.infer<typeof schema>;

export default function ForgotPassword() {
  const forgot = useForgotPassword();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const { register, handleSubmit, formState } = useForm<FormValues>({
    defaultValues: { email: '' },
  });

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = cardRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.from('.auth-field', {
        y: 20,
        opacity: 0,
        stagger: 0.05,
        duration: 0.4,
        ease: 'power2.out',
      });
    }, el);
    return () => ctx.revert();
  }, [sentTo]);

  const onSubmit = handleSubmit((values) => {
    const result = schema.safeParse(values);
    if (!result.success) return;
    const email = result.data.email.trim().toLowerCase();
    // Backend is intentionally silent about whether the account exists, so we
    // always advance to the confirmation screen regardless of the response.
    forgot.mutate(
      { email },
      { onSettled: () => setSentTo(email) }
    );
  });

  return (
    <div className="relative grid min-h-[100svh] -mt-[72px] grid-cols-1 lg:grid-cols-2">
      {/* Left brand panel */}
      <div className="relative hidden overflow-hidden lg:block">
        <ParticleField />
        <div className="container-q relative z-10 flex h-full flex-col justify-center pt-[72px]">
          <p className="text-label-mono text-[color:var(--color-gold-light)]">
            {sentTo ? 'Check your inbox' : 'Account recovery'}
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-6xl uppercase tracking-tight text-white">
            {sentTo ? (
              <>
                Link
                <br />
                on its way.
              </>
            ) : (
              <>
                Reset your
                <br />
                password.
              </>
            )}
          </h1>
          <p className="mt-6 max-w-[480px] text-[color:var(--color-text-secondary)]">
            {sentTo
              ? 'Open the email and tap the button to choose a new password. The link is good for one hour.'
              : 'Enter the email tied to your account and we’ll send you a secure link to set a new password.'}
          </p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex items-center justify-center px-4 pt-[88px] pb-12 lg:px-8">
        <GlassCard className="w-full max-w-md p-8">
          <div ref={cardRef}>
          {sentTo ? (
            <div className="flex flex-col gap-5">
              <div className="auth-field flex h-16 w-16 items-center justify-center rounded-full bg-[color:var(--color-brand-magenta)]/15 text-[color:var(--color-brand-magenta-light)]">
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
              </div>
              <header className="auth-field">
                <h2 className="font-[family-name:var(--font-editorial)] text-2xl text-white">
                  Check your inbox
                </h2>
                <p className="mt-1 text-sm text-[color:var(--color-text-secondary)]">
                  If an account exists for{' '}
                  <span className="text-white">{sentTo}</span>, a password-reset link is on its
                  way. It expires in 1 hour.
                </p>
              </header>
              <Link
                to="/login"
                className="auth-field text-center text-sm text-[color:var(--color-text-secondary)] hover:text-white"
              >
                Back to sign in
              </Link>
            </div>
          ) : (
            <>
              <header className="mb-8">
                <h2 className="font-[family-name:var(--font-editorial)] text-2xl text-white">
                  Forgot password
                </h2>
                <p className="mt-1 text-sm text-[color:var(--color-text-secondary)]">
                  Remembered it?{' '}
                  <Link
                    to="/login"
                    className="text-[color:var(--color-brand-magenta-light)] underline-offset-4 hover:underline"
                  >
                    Back to sign in
                  </Link>
                </p>
              </header>

              <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
                <div className="auth-field">
                  <Input
                    label="Email"
                    type="email"
                    autoComplete="email"
                    {...register('email')}
                    error={formState.errors.email?.message}
                  />
                </div>
                <div className="auth-field mt-2">
                  <Button type="submit" block size="lg" isLoading={forgot.isPending}>
                    Send reset link
                  </Button>
                </div>
              </form>
            </>
          )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
