import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { gsap } from '@/lib/gsap';
import { prefersReducedMotion } from '@/lib/lenis';
import { useResetPassword } from '@/hooks/useAuth';
import { getApiErrorMessage } from '@/api/client';
import { toast } from '@/store/uiStore';
import { ParticleField } from '@/components/three/ParticleField';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

// Mirrors the backend passwordPolicy: 8+ chars, with an upper, a lower and a digit.
const schema = z
  .object({
    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        'Use at least one uppercase letter, one lowercase letter, and a number',
      ),
    confirm: z.string(),
  })
  .refine((v) => v.newPassword === v.confirm, {
    path: ['confirm'],
    message: 'Passwords do not match',
  });

type FormValues = z.infer<typeof schema>;

type Status = 'form' | 'success' | 'error';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const reset = useResetPassword();
  const cardRef = useRef<HTMLDivElement | null>(null);

  const token = params.get('token') ?? '';
  const email = params.get('email') ?? '';

  // No token in the URL => the link is malformed/old. Show the error state.
  const [status, setStatus] = useState<Status>(token ? 'form' : 'error');
  const [errorMsg, setErrorMsg] = useState<string | null>(
    token ? null : 'This reset link is missing its token. Request a fresh one below.',
  );

  const { register, handleSubmit, formState } = useForm<FormValues>({
    defaultValues: { newPassword: '', confirm: '' },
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
  }, [status]);

  const onSubmit = handleSubmit((values) => {
    const parsed = schema.safeParse(values);
    if (!parsed.success || !token) return;
    reset.mutate(
      { token, newPassword: parsed.data.newPassword },
      {
        onSuccess: (data) => {
          setStatus('success');
          toast.success('Password updated', 'You can now sign in with your new password.');
          const dest = `/login?email=${encodeURIComponent(data.email)}&reset=1`;
          window.setTimeout(() => navigate(dest, { replace: true }), 1600);
        },
        onError: (err) => {
          setStatus('error');
          setErrorMsg(getApiErrorMessage(err));
        },
      }
    );
  });

  const lead =
    status === 'success'
      ? { kicker: 'All set', title: ['Password', 'updated.'], blurb: 'Taking you to sign in…' }
      : status === 'error'
        ? { kicker: 'Hmm', title: ['Link', 'expired.'], blurb: 'Reset links last 1 hour and can only be used once. Request a fresh one to continue.' }
        : { kicker: 'Almost there', title: ['Choose a', 'new password.'], blurb: email ? `Setting a new password for ${email}.` : 'Pick a strong password you don’t use anywhere else.' };

  return (
    <div className="relative grid min-h-[100svh] -mt-[72px] grid-cols-1 lg:grid-cols-2">
      {/* Left brand panel */}
      <div className="relative hidden overflow-hidden lg:block">
        <ParticleField />
        <div className="container-q relative z-10 flex h-full flex-col justify-center pt-[72px]">
          <p className="text-label-mono text-[color:var(--color-gold-light)]">{lead.kicker}</p>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-6xl uppercase tracking-tight text-white">
            {lead.title[0]}
            <br />
            {lead.title[1]}
          </h1>
          <p className="mt-6 max-w-[480px] text-[color:var(--color-text-secondary)]">{lead.blurb}</p>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex items-center justify-center px-4 pt-[88px] pb-12 lg:px-8">
        <GlassCard className="w-full max-w-md p-8">
          <div ref={cardRef}>
            {/* ── Form ───────────────────────────────────────────────── */}
            {status === 'form' && (
              <>
                <header className="mb-8 auth-field">
                  <h2 className="font-[family-name:var(--font-editorial)] text-2xl text-white">
                    Create new password
                  </h2>
                  {email && (
                    <p className="mt-1 text-sm text-[color:var(--color-text-secondary)]">
                      for <span className="text-white">{email}</span>
                    </p>
                  )}
                </header>

                <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
                  <div className="auth-field">
                    <Input
                      label="New password"
                      type="password"
                      autoComplete="new-password"
                      {...register('newPassword')}
                      error={formState.errors.newPassword?.message}
                    />
                  </div>
                  <div className="auth-field">
                    <Input
                      label="Confirm password"
                      type="password"
                      autoComplete="new-password"
                      {...register('confirm')}
                      error={formState.errors.confirm?.message}
                    />
                  </div>
                  <div className="auth-field mt-2">
                    <Button type="submit" block size="lg" isLoading={reset.isPending}>
                      Update password
                    </Button>
                  </div>
                </form>
              </>
            )}

            {/* ── Success ───────────────────────────────────────────── */}
            {status === 'success' && (
              <div className="flex flex-col items-center gap-5 py-4 text-center">
                <div className="auth-field flex h-16 w-16 items-center justify-center rounded-full bg-[color:var(--color-brand-magenta)]/15 text-[color:var(--color-brand-magenta-light)]">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                </div>
                <div className="auth-field">
                  <h2 className="font-[family-name:var(--font-editorial)] text-2xl text-white">
                    Password updated
                  </h2>
                  <p className="mt-1 text-sm text-[color:var(--color-text-secondary)]">
                    Redirecting you to sign in…
                  </p>
                </div>
                <div className="auth-field w-full">
                  <Button to="/login" block size="lg" noMagnetic>
                    Continue to sign in
                  </Button>
                </div>
              </div>
            )}

            {/* ── Error (no/invalid/expired token) ──────────────────── */}
            {status === 'error' && (
              <div className="flex flex-col gap-5">
                <header className="auth-field">
                  <h2 className="font-[family-name:var(--font-editorial)] text-2xl text-white">
                    Couldn&apos;t reset that link
                  </h2>
                  <p className="mt-1 text-sm text-[color:var(--color-text-secondary)]">
                    {errorMsg ?? 'This reset link is invalid or has already been used.'}
                  </p>
                </header>
                <div className="auth-field">
                  <Button to="/forgot-password" block size="lg" noMagnetic>
                    Request a fresh link
                  </Button>
                </div>
                <Link
                  to="/login"
                  className="auth-field text-center text-sm text-[color:var(--color-text-secondary)] hover:text-white"
                >
                  Back to sign in
                </Link>
              </div>
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
