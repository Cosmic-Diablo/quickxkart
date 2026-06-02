import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { gsap } from '@/lib/gsap';
import { prefersReducedMotion } from '@/lib/lenis';
import { useVerifyEmail, useResendVerification } from '@/hooks/useAuth';
import { getApiErrorMessage } from '@/api/client';
import { ParticleField } from '@/components/three/ParticleField';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';

const RESEND_COOLDOWN = 45; // seconds

// 'verifying' → a magic-link token is being confirmed.
// 'success'   → verified; bouncing to sign-in.
// 'error'     → token invalid/expired.
// 'await'     → no token in URL; we're waiting on the user to open their email.
type Status = 'verifying' | 'success' | 'error' | 'await';

export default function VerifyEmail() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const verify = useVerifyEmail();
  const resend = useResendVerification();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const firedRef = useRef(false);

  const token = params.get('token') ?? '';
  const [email, setEmail] = useState(params.get('email') ?? '');
  const [status, setStatus] = useState<Status>(token ? 'verifying' : 'await');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  // Auto-verify on arrival from the magic link. The verify call is a JS-driven
  // POST — not the bare GET of the link — so naive email scanners that only
  // fetch the HTML won't consume the token. The ref guards against StrictMode's
  // double-invoke so we fire exactly once.
  useEffect(() => {
    if (!token || firedRef.current) return;
    firedRef.current = true;
    verify.mutate(
      { token },
      {
        onSuccess: (data) => {
          setStatus('success');
          const dest = `/login?email=${encodeURIComponent(data.email)}&verified=1`;
          window.setTimeout(() => navigate(dest, { replace: true }), 1800);
        },
        onError: (err) => {
          setStatus('error');
          setErrorMsg(getApiErrorMessage(err));
        },
      }
    );
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Resend cooldown ticker.
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setInterval(() => setCooldown((c) => (c <= 1 ? 0 : c - 1)), 1000);
    return () => window.clearInterval(t);
  }, [cooldown]);

  // Entrance animation, re-run when the panel content changes.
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

  const onResend = () => {
    if (!email.trim() || cooldown > 0 || resend.isPending) return;
    resend.mutate({ email: email.trim().toLowerCase() });
    setCooldown(RESEND_COOLDOWN);
  };

  // Left-panel copy adapts to where we are in the flow.
  const lead =
    status === 'success'
      ? { kicker: "You're in", title: ['Email', 'verified.'], blurb: 'Your account is active. Taking you to sign in…' }
      : status === 'error'
        ? { kicker: 'Hmm', title: ['Link', 'expired.'], blurb: 'Verification links last 24 hours and can only be used once. Send yourself a fresh one below.' }
        : status === 'verifying'
          ? { kicker: 'One moment', title: ['Verifying', 'your email.'], blurb: 'Confirming your magic link — this only takes a second.' }
          : { kicker: 'One last step', title: ['Check', 'your inbox.'], blurb: 'We sent a verification link to your email. Click the button in that email to activate your account.' };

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
            {/* ── Verifying ─────────────────────────────────────────── */}
            {status === 'verifying' && (
              <div className="flex flex-col items-center gap-5 py-6 text-center auth-field">
                <Spinner size="lg" label="Verifying your email" />
                <p className="text-[color:var(--color-text-secondary)]">
                  Verifying your email…
                </p>
              </div>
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
                    Email verified
                  </h2>
                  <p className="mt-1 text-sm text-[color:var(--color-text-secondary)]">
                    Your account is active. Redirecting you to sign in…
                  </p>
                </div>
                <div className="auth-field w-full">
                  <Button to="/login" block size="lg" noMagnetic>
                    Continue to sign in
                  </Button>
                </div>
              </div>
            )}

            {/* ── Error (invalid / expired token) ───────────────────── */}
            {status === 'error' && (
              <div className="flex flex-col gap-5">
                <header className="auth-field">
                  <h2 className="font-[family-name:var(--font-editorial)] text-2xl text-white">
                    Couldn&apos;t verify that link
                  </h2>
                  <p className="mt-1 text-sm text-[color:var(--color-text-secondary)]">
                    {errorMsg ?? 'This verification link is invalid or has already been used.'}
                  </p>
                </header>

                {!params.get('email') && (
                  <div className="auth-field">
                    <Input
                      label="Email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                )}

                <div className="auth-field">
                  <Button
                    block
                    size="lg"
                    onClick={onResend}
                    isLoading={resend.isPending}
                    disabled={!email.trim() || cooldown > 0}
                  >
                    {cooldown > 0 ? `Resend link in ${cooldown}s` : 'Send a fresh link'}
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

            {/* ── Await (no token — user just registered / was bounced) ─ */}
            {status === 'await' && (
              <div className="flex flex-col gap-5">
                <header className="auth-field">
                  <h2 className="font-[family-name:var(--font-editorial)] text-2xl text-white">
                    Check your inbox
                  </h2>
                  <p className="mt-1 text-sm text-[color:var(--color-text-secondary)]">
                    {email ? (
                      <>
                        We sent a verification link to{' '}
                        <span className="text-white">{email}</span>. Open it to activate
                        your account.
                      </>
                    ) : (
                      'Enter your email and we’ll send you a verification link.'
                    )}
                  </p>
                </header>

                {!params.get('email') && (
                  <div className="auth-field">
                    <Input
                      label="Email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                )}

                <div className="auth-field">
                  <Button
                    block
                    size="lg"
                    variant={email && params.get('email') ? 'secondary' : 'primary'}
                    onClick={onResend}
                    isLoading={resend.isPending}
                    disabled={!email.trim() || cooldown > 0}
                  >
                    {cooldown > 0 ? `Resend link in ${cooldown}s` : 'Resend verification link'}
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
