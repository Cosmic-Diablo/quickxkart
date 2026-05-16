import { Link } from 'react-router-dom';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { RevealOnScroll } from '@/components/animations/RevealOnScroll';
import { CountUp } from '@/components/animations/CountUp';

const VALUES = [
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    ),
    title: 'Uncompromising Quality',
    body: 'Every fabric is tested for colour-fastness, tensile strength, and finish before it reaches your doorstep. We partner only with certified weavers and mills.',
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </svg>
    ),
    title: 'Accessible Fashion',
    body: 'Premium Indian clothing should not be a privilege. Our direct-from-weaver model eliminates middlemen and passes savings to you — prices that celebrate, not exclude.',
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
    title: 'Rooted in India',
    body: 'From the weavers of Varanasi to the block-printers of Jaipur — every product carries the soul of a craft tradition. Buy Indian, celebrate India.',
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.5 19.79 19.79 0 0 1 1.61 4.87 2 2 0 0 1 3.58 2.68h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.18 6.18l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
      </svg>
    ),
    title: 'Always Here For You',
    body: 'Our customer happiness team is available 7 days a week. Easy 7-day returns, no-questions-asked. Fashion should bring joy, not hassle.',
  },
];

const STATS = [
  { value: 5000, label: 'Brands & Artisans', suffix: '+' },
  { value: 10, label: 'Million Happy Customers', suffix: 'M+' },
  { value: 25000, label: 'Pin Codes Served', suffix: '+' },
  { value: 100000, label: 'Styles Available', suffix: '+' },
];

const TEAM = [
  { name: 'Aryan Mehta', role: 'Co-founder & CEO', img: 'https://picsum.photos/seed/aryan/200/200' },
  { name: 'Priya Sharma', role: 'Co-founder & CPO', img: 'https://picsum.photos/seed/priya/200/200' },
  { name: 'Rohan Gupta', role: 'CTO', img: 'https://picsum.photos/seed/rohan/200/200' },
  { name: 'Ananya Iyer', role: 'Head of Design', img: 'https://picsum.photos/seed/ananya/200/200' },
];

export default function About() {
  return (
    <div>
      {/* Hero */}
      <section className="relative isolate overflow-hidden" style={{ minHeight: '420px' }}>
        <div className="absolute inset-0 bg-gradient-to-b from-[color:var(--color-bg-deep)]/20 to-[color:var(--color-bg-deep)]" />
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'radial-gradient(ellipse at 30% 60%, rgba(212,0,106,0.4) 0%, transparent 60%), radial-gradient(ellipse at 70% 40%, rgba(26,45,142,0.5) 0%, transparent 60%)',
          }}
        />
        <div className="container-q relative z-10 flex min-h-[420px] flex-col justify-center py-20">
          <RevealOnScroll direction="up">
            <p className="text-label-mono text-[color:var(--color-gold-light)]">Our Story</p>
            <h1 className="mt-3 max-w-[14ch] font-[family-name:var(--font-display)] text-5xl uppercase tracking-tight text-white md:text-7xl">
              Born in India. Built for India.
            </h1>
            <p className="mt-6 max-w-[680px] text-[18px] leading-relaxed text-[color:var(--color-text-secondary)]">
              QuickXKart started with a single belief: that every Indian deserves access to the finest
              handcrafted clothing — without paying a luxury premium. We exist to bridge brilliant
              artisans with fashion-forward customers across every corner of India.
            </p>
          </RevealOnScroll>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-white/[0.06] bg-white/[0.02] py-14">
        <div className="container-q grid grid-cols-2 gap-8 md:grid-cols-4">
          {STATS.map((stat) => (
            <RevealOnScroll key={stat.label} direction="up" delay={0.1}>
              <div className="text-center">
                <p className="font-[family-name:var(--font-display)] text-4xl text-white md:text-5xl">
                  <CountUp to={stat.value} duration={2} />
                  {stat.suffix}
                </p>
                <p className="mt-2 text-[13px] text-[color:var(--color-text-muted)]">{stat.label}</p>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* Mission */}
      <section className="container-q section-q">
        <RevealOnScroll direction="up">
          <div className="mx-auto max-w-[760px] text-center">
            <p className="text-label-mono text-[color:var(--color-gold)]">Our Mission</p>
            <h2 className="mt-4 font-[family-name:var(--font-editorial)] text-3xl text-white md:text-4xl">
              Celebrating India's craft heritage, one outfit at a time.
            </h2>
            <p className="mt-6 text-[16px] leading-relaxed text-[color:var(--color-text-secondary)]">
              We work with over 5,000 weavers, dyers, tailors, and artisans across 18 states. Each
              piece tells the story of a tradition — Banarasi silk, Rajasthani block print, Lucknowi
              chikankari. When you wear QuickXKart, you wear India's legacy.
            </p>
          </div>
        </RevealOnScroll>
      </section>

      {/* Values */}
      <section className="container-q pb-16">
        <RevealOnScroll direction="up">
          <p className="text-label-mono mb-10 text-center text-[color:var(--color-gold)]">What We Stand For</p>
        </RevealOnScroll>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v, i) => (
            <RevealOnScroll key={v.title} direction="up" delay={i * 0.1}>
              <GlassCard className="flex flex-col gap-4 p-6">
                <div className="w-fit rounded-lg bg-[color:var(--color-brand-magenta)]/10 p-3 text-[color:var(--color-brand-magenta)]">
                  {v.icon}
                </div>
                <h3 className="text-[15px] font-semibold text-white">{v.title}</h3>
                <p className="text-[13px] leading-relaxed text-[color:var(--color-text-secondary)]">{v.body}</p>
              </GlassCard>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* Team */}
      <section className="container-q pb-20">
        <RevealOnScroll direction="up">
          <p className="text-label-mono mb-2 text-[color:var(--color-gold)]">The Team</p>
          <h2 className="mb-10 font-[family-name:var(--font-editorial)] text-3xl text-white">People behind the brand</h2>
        </RevealOnScroll>
        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-4">
          {TEAM.map((member, i) => (
            <RevealOnScroll key={member.name} direction="up" delay={i * 0.1}>
              <GlassCard className="flex flex-col items-center gap-4 p-6 text-center">
                <img
                  src={member.img}
                  alt={member.name}
                  className="h-20 w-20 rounded-full object-cover ring-2 ring-[color:var(--color-brand-magenta)]/30"
                  loading="lazy"
                />
                <div>
                  <p className="font-medium text-white">{member.name}</p>
                  <p className="mt-0.5 text-[13px] text-[color:var(--color-text-muted)]">{member.role}</p>
                </div>
              </GlassCard>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-white/[0.06] bg-white/[0.02] py-16">
        <RevealOnScroll direction="up">
          <div className="container-q text-center">
            <h2 className="font-[family-name:var(--font-editorial)] text-3xl text-white">
              Join the Festive Revolution
            </h2>
            <p className="mx-auto mt-4 max-w-[520px] text-[color:var(--color-text-secondary)]">
              Discover 100,000+ styles from India's finest artisans, delivered to your door with COD and easy returns.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link to="/products">
                <Button size="lg">Shop Now</Button>
              </Link>
              <Link to="/careers">
                <Button size="lg" variant="secondary">Join Our Team</Button>
              </Link>
            </div>
          </div>
        </RevealOnScroll>
      </section>
    </div>
  );
}
