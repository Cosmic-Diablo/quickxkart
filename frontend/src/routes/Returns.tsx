import { GlassCard } from '@/components/ui/GlassCard';
import { RevealOnScroll } from '@/components/animations/RevealOnScroll';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

const STEPS = [
  { step: '01', title: 'Initiate Return', body: 'Log in to your account, go to My Orders, and click "Return" on the eligible item within 7 days of delivery.' },
  { step: '02', title: 'Pack Securely', body: 'Place the item in its original packaging (or any clean bag) with the original tags intact. No damage, no wear.' },
  { step: '03', title: 'Pickup Scheduled', body: 'We arrange a free pickup from your doorstep within 2 business days. No trip to the courier office needed.' },
  { step: '04', title: 'Refund Processed', body: 'Once we receive and inspect the item, your refund is credited within 5–7 business days to your original payment method.' },
];

const NON_RETURNABLE = [
  'Innerwear, lingerie, and swimwear',
  'Items that have been washed, worn, or altered',
  'Products without original tags or packaging',
  'Customised or personalised items',
  'Items purchased during "Final Sale" or "No Return" promotions',
  'Perishable goods and beauty products',
];

export default function Returns() {
  return (
    <div>
      <section className="relative isolate" style={{ minHeight: '260px' }}>
        <div className="absolute inset-0 bg-gradient-to-b from-[color:var(--color-bg-deep)]/20 to-[color:var(--color-bg-deep)]" />
        <div className="container-q relative z-10 flex min-h-[260px] flex-col justify-center py-16">
          <RevealOnScroll direction="up">
            <p className="text-label-mono text-[color:var(--color-gold-light)]">Hassle-Free</p>
            <h1 className="mt-3 font-[family-name:var(--font-display)] text-5xl uppercase tracking-tight text-white md:text-6xl">
              Returns & Refunds
            </h1>
            <p className="mt-4 max-w-[600px] text-[color:var(--color-text-secondary)]">
              Not happy with your order? No problem. We offer easy 7-day returns on most items — free pickup, fast refund.
            </p>
          </RevealOnScroll>
        </div>
      </section>

      {/* Policy highlight */}
      <div className="container-q mb-12">
        <RevealOnScroll direction="up">
          <GlassCard strong className="p-8 text-center">
            <p className="font-[family-name:var(--font-display)] text-5xl text-[color:var(--color-brand-magenta)]">7</p>
            <p className="mt-2 text-xl font-medium text-white">Day Return Window</p>
            <p className="mt-2 text-[color:var(--color-text-secondary)]">
              From the date of delivery. Free pickup. No questions asked.
            </p>
          </GlassCard>
        </RevealOnScroll>
      </div>

      {/* How it works */}
      <section className="container-q mb-16">
        <RevealOnScroll direction="up">
          <p className="text-label-mono mb-8 text-[color:var(--color-gold)]">How It Works</p>
        </RevealOnScroll>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <RevealOnScroll key={s.step} direction="up" delay={i * 0.1}>
              <GlassCard className="flex flex-col gap-3 p-6">
                <p className="font-[family-name:var(--font-display)] text-3xl text-[color:var(--color-brand-magenta)]/40">{s.step}</p>
                <h3 className="text-[15px] font-semibold text-white">{s.title}</h3>
                <p className="text-[13px] leading-relaxed text-[color:var(--color-text-secondary)]">{s.body}</p>
              </GlassCard>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* Non-returnable */}
      <section className="container-q mb-16">
        <RevealOnScroll direction="up">
          <GlassCard className="p-8">
            <h2 className="mb-6 font-[family-name:var(--font-editorial)] text-2xl text-white">
              Items not eligible for return
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {NON_RETURNABLE.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[14px] text-[color:var(--color-text-secondary)]">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[color:var(--color-brand-magenta)]" />
                  {item}
                </li>
              ))}
            </ul>
          </GlassCard>
        </RevealOnScroll>
      </section>

      {/* Refund timeline */}
      <section className="container-q mb-20">
        <RevealOnScroll direction="up">
          <GlassCard className="p-8">
            <h2 className="mb-4 font-[family-name:var(--font-editorial)] text-2xl text-white">Refund Timeline</h2>
            <div className="space-y-4 text-[14px]">
              <div className="flex items-start justify-between gap-4 border-b border-white/[0.06] pb-4">
                <span className="text-[color:var(--color-text-secondary)]">UPI / Net Banking / Cards</span>
                <span className="font-medium text-white">5–7 business days</span>
              </div>
              <div className="flex items-start justify-between gap-4 border-b border-white/[0.06] pb-4">
                <span className="text-[color:var(--color-text-secondary)]">Wallets (Paytm, PhonePe, etc.)</span>
                <span className="font-medium text-white">2–3 business days</span>
              </div>
              <div className="flex items-start justify-between gap-4 border-b border-white/[0.06] pb-4">
                <span className="text-[color:var(--color-text-secondary)]">Cash on Delivery orders</span>
                <span className="font-medium text-white">Refunded to bank account within 7 days</span>
              </div>
              <div className="flex items-start justify-between gap-4">
                <span className="text-[color:var(--color-text-secondary)]">QuickXKart Store Credit</span>
                <span className="font-medium text-[color:var(--color-gold)]">Instant on pickup confirmation</span>
              </div>
            </div>
          </GlassCard>
        </RevealOnScroll>
      </section>

      <div className="container-q pb-20 text-center">
        <p className="mb-4 text-[color:var(--color-text-secondary)]">Still have questions about your return?</p>
        <Link to="/contact">
          <Button size="lg" variant="secondary">Contact Support</Button>
        </Link>
      </div>
    </div>
  );
}
