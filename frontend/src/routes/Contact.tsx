import { useState, type FormEvent } from 'react';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { RevealOnScroll } from '@/components/animations/RevealOnScroll';
import { toast } from '@/store/uiStore';

const CONTACT_CARDS = [
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.5 19.79 19.79 0 0 1 1.61 4.87 2 2 0 0 1 3.58 2.68h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.18 6.18l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
      </svg>
    ),
    title: 'Phone Support',
    info: '+91 80 4567 8900',
    sub: 'Mon–Sat, 9 AM – 7 PM IST',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
        <polyline points="22,6 12,13 2,6" />
      </svg>
    ),
    title: 'Email Us',
    info: 'management@quickxkart.com',
    sub: 'We reply within 24 hours',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    ),
    title: 'Visit Us',
    info: 'Sector-2, Noida',
    sub: 'Gautam Buddha Nagar, UP – 201301, India',
  },
];

const SUBJECTS = [
  'Order Issue',
  'Return / Refund',
  'Product Query',
  'Bulk / Corporate Order',
  'Seller Partnership',
  'Other',
];

export default function Contact() {
  const [formData, setFormData] = useState({ name: '', email: '', subject: SUBJECTS[0]!, message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    // Simulate form submission (replace with actual API call)
    await new Promise((r) => setTimeout(r, 1200));
    setSending(false);
    setFormData({ name: '', email: '', subject: SUBJECTS[0]!, message: '' });
    toast.success('Message sent!', "We'll get back to you within 24 hours.");
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative isolate overflow-hidden" style={{ minHeight: '280px' }}>
        <div className="absolute inset-0 bg-gradient-to-b from-[color:var(--color-bg-deep)]/20 to-[color:var(--color-bg-deep)]" />
        <div className="container-q relative z-10 flex min-h-[280px] flex-col justify-center py-16">
          <RevealOnScroll direction="up">
            <p className="text-label-mono text-[color:var(--color-gold-light)]">Get in Touch</p>
            <h1 className="mt-3 font-[family-name:var(--font-display)] text-5xl uppercase tracking-tight text-white md:text-6xl">
              Contact Us
            </h1>
            <p className="mt-4 max-w-[600px] text-[color:var(--color-text-secondary)]">
              Have a question, feedback, or need help with an order? Our team is here to help — every day of the week.
            </p>
          </RevealOnScroll>
        </div>
      </section>

      {/* Contact cards */}
      <div className="container-q mb-12 grid gap-4 sm:grid-cols-3">
        {CONTACT_CARDS.map((card, i) => (
          <RevealOnScroll key={card.title} direction="up" delay={i * 0.1}>
            <GlassCard className="flex items-start gap-4 p-6">
              <div className="mt-0.5 shrink-0 rounded-lg bg-[color:var(--color-brand-magenta)]/10 p-3 text-[color:var(--color-brand-magenta)]">
                {card.icon}
              </div>
              <div>
                <p className="text-[13px] text-[color:var(--color-text-muted)]">{card.title}</p>
                <p className="mt-1 font-medium text-white">{card.info}</p>
                <p className="mt-0.5 text-[12px] text-[color:var(--color-text-muted)]">{card.sub}</p>
              </div>
            </GlassCard>
          </RevealOnScroll>
        ))}
      </div>

      {/* Form */}
      <div className="container-q pb-20">
        <RevealOnScroll direction="up">
          <GlassCard strong className="mx-auto max-w-[680px] p-8 md:p-10">
            <h2 className="mb-6 font-[family-name:var(--font-editorial)] text-2xl text-white">
              Send us a message
            </h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  label="Your Name"
                  placeholder="Rahul Kumar"
                  value={formData.name}
                  onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                  required
                />
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="rahul@email.com"
                  value={formData.email}
                  onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-medium text-[color:var(--color-text-secondary)]">
                  Subject
                </label>
                <select
                  value={formData.subject}
                  onChange={(e) => setFormData((p) => ({ ...p, subject: e.target.value }))}
                  className="w-full rounded-lg border border-white/[0.10] bg-white/[0.04] px-4 py-3 text-[14px] text-white outline-none transition focus:border-[color:var(--color-brand-magenta)]/60 focus:ring-1 focus:ring-[color:var(--color-brand-magenta)]/30"
                  style={{ colorScheme: 'dark' }}
                >
                  {SUBJECTS.map((s) => (
                    <option key={s} value={s} style={{ background: '#0d0e23' }}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-medium text-[color:var(--color-text-secondary)]">
                  Message
                </label>
                <textarea
                  rows={5}
                  placeholder="Tell us how we can help you..."
                  value={formData.message}
                  onChange={(e) => setFormData((p) => ({ ...p, message: e.target.value }))}
                  required
                  className="w-full resize-none rounded-lg border border-white/[0.10] bg-white/[0.04] px-4 py-3 text-[14px] text-white outline-none transition focus:border-[color:var(--color-brand-magenta)]/60 focus:ring-1 focus:ring-[color:var(--color-brand-magenta)]/30 placeholder:text-[color:var(--color-text-muted)]"
                />
              </div>

              <Button type="submit" size="lg" isLoading={sending}>
                {sending ? 'Sending…' : 'Send Message'}
              </Button>
            </form>
          </GlassCard>
        </RevealOnScroll>
      </div>
    </div>
  );
}
