import { GlassCard } from '@/components/ui/GlassCard';
import { RevealOnScroll } from '@/components/animations/RevealOnScroll';

const SECTIONS = [
  {
    title: '1. Information We Collect',
    content: `We collect information you provide directly:
• Account registration: name, email address, phone number, password (hashed)
• Shipping addresses and billing details
• Order history and transaction records
• Reviews, ratings, and feedback you submit
• Customer support communications

We also collect information automatically:
• Device and browser type, IP address, operating system
• Pages visited, time spent, click-stream data (via cookies and analytics)
• Location data (city/state level, derived from IP — we do not use GPS)`,
  },
  {
    title: '2. How We Use Your Information',
    content: `We use your data to:
• Process and fulfill your orders; send shipping updates and invoices
• Personalise product recommendations and promotional content
• Respond to customer support queries
• Detect and prevent fraud or abuse
• Comply with legal obligations under the Information Technology Act, 2000 and applicable Indian law
• Send transactional emails (order confirmations, OTPs, shipping notifications) — you cannot opt out of these
• Send marketing emails — you may opt out at any time via the unsubscribe link`,
  },
  {
    title: '3. Data Sharing',
    content: `We do not sell your personal data. We share it only with:
• Logistics partners (Delhivery, BlueDart, etc.) — to fulfill shipments
• Payment processors (Razorpay) — for secure payment handling
• Cloud service providers (AWS, Cloudinary) — for infrastructure
• Analytics providers (anonymised data only)
• Law enforcement, when required by court order or statutory obligation

All third-party processors are contractually bound to handle data in accordance with applicable law.`,
  },
  {
    title: '4. Cookies & Tracking',
    content: `We use:
• Essential cookies — required for login, cart, and checkout. Cannot be disabled.
• Analytics cookies — to understand site usage (Google Analytics, anonymised). You may opt out.
• Marketing cookies — for retargeting ads. Requires your consent; manageable via cookie banner.

You can manage cookie preferences in your browser settings at any time.`,
  },
  {
    title: '5. Data Retention',
    content: `• Active account data: retained while your account is active + 3 years after deletion
• Order and transaction records: 7 years (as required by Indian GST law)
• Marketing data: until you unsubscribe or withdraw consent
• Support tickets: 2 years

You may request deletion of your account and personal data by emailing management@quickxkart.com. Legal retention obligations may prevent full deletion of certain records.`,
  },
  {
    title: '6. Your Rights',
    content: `Under the Digital Personal Data Protection Act, 2023 (India) and applicable law, you have the right to:
• Access the personal data we hold about you
• Correct inaccurate data
• Request erasure (subject to legal retention obligations)
• Object to or restrict processing for marketing
• Data portability — receive a machine-readable copy of your data
• Lodge a complaint with the Data Protection Board of India

To exercise any of these rights, contact: management@quickxkart.com`,
  },
  {
    title: '7. Security',
    content: `We implement industry-standard security measures:
• All data in transit is encrypted via TLS 1.3
• Passwords are hashed using bcrypt with a cost factor of 12
• Payment data is tokenised by Razorpay — we never store card numbers
• Regular penetration testing and security audits
• Two-factor authentication available for your account

No internet transmission is 100% secure. If you become aware of any security incident, please notify management@quickxkart.com immediately.`,
  },
  {
    title: '8. Children\'s Privacy',
    content: `QuickXKart is not directed at children under the age of 13. We do not knowingly collect personal data from children under 13. If you believe we have inadvertently collected such data, please contact us and we will delete it promptly.`,
  },
  {
    title: '9. Changes to This Policy',
    content: `We may update this Privacy Policy from time to time. Material changes will be communicated via email or a prominent notice on the site at least 14 days before they take effect. Continued use of our services after the effective date constitutes acceptance of the updated policy.`,
  },
  {
    title: '10. Contact Our DPO',
    content: `For any privacy-related questions or to exercise your data rights:

Data Protection Officer
QuickXKart Private Limited
Desk No. WSA006, B-128, First Floor, Sector-2, Noida, Gautam Buddha Nagar, Uttar Pradesh – 201301, India
Email: management@quickxkart.com
Phone: +91 80 4567 8900 (Mon–Fri, 10 AM – 6 PM IST)`,
  },
];

export default function Privacy() {
  return (
    <div>
      <section className="relative isolate" style={{ minHeight: '260px' }}>
        <div className="absolute inset-0 bg-gradient-to-b from-[color:var(--color-bg-deep)]/20 to-[color:var(--color-bg-deep)]" />
        <div className="container-q relative z-10 flex min-h-[260px] flex-col justify-center py-16">
          <RevealOnScroll direction="up">
            <p className="text-label-mono text-[color:var(--color-gold-light)]">Legal</p>
            <h1 className="mt-3 font-[family-name:var(--font-display)] text-5xl uppercase tracking-tight text-white md:text-6xl">
              Privacy Policy
            </h1>
            <p className="mt-4 max-w-[600px] text-[color:var(--color-text-secondary)]">
              Effective date: 1 January 2026 · Last updated: 11 May 2026
            </p>
            <p className="mt-2 max-w-[600px] text-[color:var(--color-text-secondary)]">
              QuickXKart Private Limited ("we", "us", "our") is committed to protecting your privacy. This policy explains what data we collect, how we use it, and your rights.
            </p>
          </RevealOnScroll>
        </div>
      </section>

      <div className="container-q pb-20">
        <div className="mx-auto max-w-[800px] space-y-6">
          {SECTIONS.map((section, i) => (
            <RevealOnScroll key={section.title} direction="up" delay={i * 0.04}>
              <GlassCard className="p-6 md:p-8">
                <h2 className="mb-4 font-[family-name:var(--font-editorial)] text-xl text-white">
                  {section.title}
                </h2>
                <p className="whitespace-pre-line text-[14px] leading-relaxed text-[color:var(--color-text-secondary)]">
                  {section.content}
                </p>
              </GlassCard>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </div>
  );
}
