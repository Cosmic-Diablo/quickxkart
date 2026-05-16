import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { RevealOnScroll } from '@/components/animations/RevealOnScroll';

const OPEN_ROLES = [
  {
    title: 'Senior Frontend Engineer',
    team: 'Engineering',
    type: 'Full-time · Remote-friendly',
    location: 'Bengaluru / Remote',
    desc: 'Help us build the most visually stunning fashion experience in India. You\'ll work with React, Three.js, GSAP, and cutting-edge WebGL — and you\'ll have the creative freedom to push boundaries.',
    skills: ['React', 'TypeScript', 'Three.js / WebGL', 'GSAP', 'Tailwind CSS'],
  },
  {
    title: 'Backend Engineer (Node.js)',
    team: 'Engineering',
    type: 'Full-time · Hybrid',
    location: 'Bengaluru',
    desc: 'Scale our Express + Prisma + MySQL backend to handle 100,000+ SKUs and millions of orders. You\'ll architect high-performance APIs, own data pipelines, and collaborate with a world-class team.',
    skills: ['Node.js', 'TypeScript', 'Prisma ORM', 'MySQL', 'Redis'],
  },
  {
    title: 'Product Designer (UI/UX)',
    team: 'Design',
    type: 'Full-time · Remote-friendly',
    location: 'Bengaluru / Remote',
    desc: 'Shape the future of Indian fashion e-commerce. Design pixel-perfect interfaces, prototype interactions, and collaborate directly with engineers to bring the "Festive Futurism" vision to life.',
    skills: ['Figma', 'Motion Design', 'Design Systems', 'User Research', 'Prototyping'],
  },
  {
    title: 'Category Manager – Ethnic Wear',
    team: 'Business',
    type: 'Full-time · On-site',
    location: 'Bengaluru',
    desc: 'Own the Ethnic Wear vertical end-to-end: supplier relationships, assortment planning, pricing strategy, and seasonal campaigns. You\'ll directly impact revenue for our fastest-growing category.',
    skills: ['Category Management', 'Vendor Relations', 'Data Analysis', 'Merchandising'],
  },
  {
    title: 'Growth Marketing Manager',
    team: 'Marketing',
    type: 'Full-time · Hybrid',
    location: 'Bengaluru',
    desc: 'Drive user acquisition, retention, and revenue growth across channels — SEO, paid ads, influencer, email, and more. Own the full funnel from awareness to repeat purchase.',
    skills: ['Performance Marketing', 'SEO/SEM', 'Analytics', 'Email Marketing', 'A/B Testing'],
  },
];

const PERKS = [
  { icon: '💰', title: 'Competitive Salary + ESOPs', body: 'Market-beating compensation with equity participation. Your growth mirrors the company\'s.' },
  { icon: '🏠', title: 'Remote-Friendly', body: 'Most roles are remote or hybrid. We care about output, not office attendance.' },
  { icon: '📚', title: '₹50,000 Learning Budget', body: 'Annual budget for courses, conferences, books, or certifications — no questions asked.' },
  { icon: '🏥', title: 'Health Insurance', body: 'Comprehensive family health cover for you, your spouse, and dependent children.' },
  { icon: '🎉', title: 'Festival Leave', body: '24 paid leaves + all national holidays. We celebrate every festival — we\'re a fashion company after all.' },
  { icon: '👗', title: 'Staff Wardrobe Allowance', body: '₹15,000 annual allowance to shop on QuickXKart. Because you should wear what you sell.' },
];

export default function Careers() {
  return (
    <div>
      {/* Hero */}
      <section className="relative isolate overflow-hidden" style={{ minHeight: '360px' }}>
        <div className="absolute inset-0 bg-gradient-to-b from-[color:var(--color-bg-deep)]/20 to-[color:var(--color-bg-deep)]" />
        <div
          className="absolute inset-0 opacity-15"
          style={{ backgroundImage: 'radial-gradient(ellipse at 20% 50%, rgba(212,0,106,0.5) 0%, transparent 50%)' }}
        />
        <div className="container-q relative z-10 flex min-h-[360px] flex-col justify-center py-20">
          <RevealOnScroll direction="up">
            <p className="text-label-mono text-[color:var(--color-gold-light)]">We're Hiring</p>
            <h1 className="mt-3 max-w-[16ch] font-[family-name:var(--font-display)] text-5xl uppercase tracking-tight text-white md:text-6xl">
              Join the Festive Revolution
            </h1>
            <p className="mt-6 max-w-[640px] text-[18px] leading-relaxed text-[color:var(--color-text-secondary)]">
              We're building India's most beloved fashion platform — and we want bold, curious people who care deeply about craft, technology, and the customer. Come shape the future with us.
            </p>
          </RevealOnScroll>
        </div>
      </section>

      {/* Perks */}
      <section className="container-q mb-16">
        <RevealOnScroll direction="up">
          <p className="text-label-mono mb-8 text-[color:var(--color-gold)]">Why QuickXKart?</p>
        </RevealOnScroll>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PERKS.map((perk, i) => (
            <RevealOnScroll key={perk.title} direction="up" delay={i * 0.08}>
              <GlassCard className="flex items-start gap-4 p-6">
                <span className="text-2xl">{perk.icon}</span>
                <div>
                  <p className="font-medium text-white">{perk.title}</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-[color:var(--color-text-secondary)]">{perk.body}</p>
                </div>
              </GlassCard>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* Open roles */}
      <section className="container-q mb-20">
        <RevealOnScroll direction="up">
          <p className="text-label-mono mb-2 text-[color:var(--color-gold)]">Open Positions</p>
          <h2 className="mb-8 font-[family-name:var(--font-editorial)] text-3xl text-white">
            {OPEN_ROLES.length} roles available
          </h2>
        </RevealOnScroll>

        <div className="space-y-4">
          {OPEN_ROLES.map((role, i) => (
            <RevealOnScroll key={role.title} direction="up" delay={i * 0.08}>
              <GlassCard className="p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="text-[11px] font-semibold uppercase tracking-widest text-[color:var(--color-brand-magenta)]">
                        {role.team}
                      </span>
                      <span className="text-[color:var(--color-text-muted)]">·</span>
                      <span className="text-[12px] text-[color:var(--color-text-muted)]">{role.type}</span>
                      <span className="text-[color:var(--color-text-muted)]">·</span>
                      <span className="text-[12px] text-[color:var(--color-text-muted)]">{role.location}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-white">{role.title}</h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-[color:var(--color-text-secondary)]">{role.desc}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {role.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-sm border border-white/[0.08] bg-white/[0.04] px-2.5 py-0.5 text-[12px] text-[color:var(--color-text-muted)]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="shrink-0">
                    <a href={`mailto:careers@quickxkart.com?subject=Application: ${role.title}`}>
                      <Button size="sm">Apply Now</Button>
                    </a>
                  </div>
                </div>
              </GlassCard>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* General CTA */}
      <section className="border-t border-white/[0.06] bg-white/[0.02] py-16">
        <RevealOnScroll direction="up">
          <div className="container-q text-center">
            <h2 className="font-[family-name:var(--font-editorial)] text-2xl text-white">
              Don't see the right role?
            </h2>
            <p className="mx-auto mt-3 max-w-[480px] text-[color:var(--color-text-secondary)]">
              We're always looking for exceptional talent. Send us your CV and tell us how you'd contribute.
            </p>
            <div className="mt-6">
              <a href="mailto:careers@quickxkart.com">
                <Button size="lg" variant="secondary">Send Open Application</Button>
              </a>
            </div>
          </div>
        </RevealOnScroll>
      </section>
    </div>
  );
}
