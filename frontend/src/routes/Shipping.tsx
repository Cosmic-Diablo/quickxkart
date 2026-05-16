import { GlassCard } from '@/components/ui/GlassCard';
import { RevealOnScroll } from '@/components/animations/RevealOnScroll';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

const SHIPPING_TIERS = [
  {
    icon: '🚀',
    title: 'Standard Delivery',
    time: '3–5 business days',
    price: '₹49',
    note: 'Free on orders above ₹999',
  },
  {
    icon: '⚡',
    title: 'Express Delivery',
    time: '1–2 business days',
    price: '₹99',
    note: 'Available in 50+ cities',
  },
  {
    icon: '🌟',
    title: 'Same-Day Delivery',
    time: 'Delivered by 9 PM today',
    price: '₹149',
    note: 'Order before 1 PM in select cities',
  },
  {
    icon: '💳',
    title: 'Cash on Delivery',
    time: '3–5 business days',
    price: '+₹25 COD charge',
    note: 'Available across 25,000+ pin codes',
  },
];

const SAME_DAY_CITIES = [
  'Bengaluru', 'Mumbai', 'Delhi NCR', 'Hyderabad',
  'Chennai', 'Pune', 'Ahmedabad', 'Kolkata',
];

const FAQS = [
  {
    q: 'How do I track my order?',
    a: 'Once your order ships, you\'ll receive an SMS and email with a tracking link. You can also check real-time status under My Orders in your account.',
  },
  {
    q: 'Can I change my delivery address after placing the order?',
    a: 'Address changes are possible within 1 hour of placing the order. Contact support immediately via chat or phone.',
  },
  {
    q: 'What if nobody is home at the time of delivery?',
    a: 'Our delivery partner will attempt delivery up to 3 times. After 3 attempts, the order is returned to our warehouse and a refund is initiated.',
  },
  {
    q: 'Do you ship internationally?',
    a: 'Currently we ship only within India. International shipping is on our roadmap — sign up for updates!',
  },
];

export default function Shipping() {
  return (
    <div>
      <section className="relative isolate" style={{ minHeight: '260px' }}>
        <div className="absolute inset-0 bg-gradient-to-b from-[color:var(--color-bg-deep)]/20 to-[color:var(--color-bg-deep)]" />
        <div className="container-q relative z-10 flex min-h-[260px] flex-col justify-center py-16">
          <RevealOnScroll direction="up">
            <p className="text-label-mono text-[color:var(--color-gold-light)]">Pan-India Delivery</p>
            <h1 className="mt-3 font-[family-name:var(--font-display)] text-5xl uppercase tracking-tight text-white md:text-6xl">
              Shipping Info
            </h1>
            <p className="mt-4 max-w-[600px] text-[color:var(--color-text-secondary)]">
              From our warehouse to your doorstep — fast, reliable shipping across India with real-time tracking.
            </p>
          </RevealOnScroll>
        </div>
      </section>

      {/* Free shipping banner */}
      <div className="container-q mb-10">
        <RevealOnScroll direction="up">
          <div className="rounded-xl border border-[color:var(--color-brand-magenta)]/30 bg-[color:var(--color-brand-magenta)]/5 p-6 text-center">
            <p className="text-[18px] font-semibold text-white">
              🎉 Free Standard Shipping on all orders above <span className="text-[color:var(--color-brand-magenta)]">₹999</span>
            </p>
          </div>
        </RevealOnScroll>
      </div>

      {/* Shipping tiers */}
      <section className="container-q mb-16">
        <RevealOnScroll direction="up">
          <p className="text-label-mono mb-8 text-[color:var(--color-gold)]">Delivery Options</p>
        </RevealOnScroll>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SHIPPING_TIERS.map((tier, i) => (
            <RevealOnScroll key={tier.title} direction="up" delay={i * 0.1}>
              <GlassCard className="flex flex-col gap-3 p-6">
                <p className="text-3xl">{tier.icon}</p>
                <h3 className="text-[15px] font-semibold text-white">{tier.title}</h3>
                <p className="text-[22px] font-bold text-[color:var(--color-brand-magenta)]">{tier.time}</p>
                <p className="text-[14px] text-white">{tier.price}</p>
                <p className="text-[12px] text-[color:var(--color-text-muted)]">{tier.note}</p>
              </GlassCard>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* Same-day cities */}
      <section className="container-q mb-16">
        <RevealOnScroll direction="up">
          <GlassCard className="p-8">
            <h2 className="mb-2 font-[family-name:var(--font-editorial)] text-2xl text-white">
              Same-Day Delivery Cities
            </h2>
            <p className="mb-6 text-[13px] text-[color:var(--color-text-muted)]">Order before 1 PM to receive your order the same evening.</p>
            <div className="flex flex-wrap gap-3">
              {SAME_DAY_CITIES.map((city) => (
                <span
                  key={city}
                  className="rounded-full border border-white/[0.10] bg-white/[0.04] px-4 py-1.5 text-[13px] font-medium text-white"
                >
                  {city}
                </span>
              ))}
            </div>
            <p className="mt-4 text-[12px] text-[color:var(--color-text-muted)]">
              More cities coming soon. COD available across 25,000+ pin codes pan-India.
            </p>
          </GlassCard>
        </RevealOnScroll>
      </section>

      {/* FAQs */}
      <section className="container-q mb-20">
        <RevealOnScroll direction="up">
          <h2 className="mb-6 font-[family-name:var(--font-editorial)] text-2xl text-white">Frequently Asked Questions</h2>
        </RevealOnScroll>
        <div className="space-y-4">
          {FAQS.map((faq, i) => (
            <RevealOnScroll key={faq.q} direction="up" delay={i * 0.08}>
              <GlassCard className="p-6">
                <h3 className="mb-2 font-medium text-white">{faq.q}</h3>
                <p className="text-[14px] leading-relaxed text-[color:var(--color-text-secondary)]">{faq.a}</p>
              </GlassCard>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      <div className="container-q pb-20 text-center">
        <p className="mb-4 text-[color:var(--color-text-secondary)]">Need help tracking or changing your order?</p>
        <Link to="/contact">
          <Button size="lg" variant="secondary">Contact Support</Button>
        </Link>
      </div>
    </div>
  );
}
