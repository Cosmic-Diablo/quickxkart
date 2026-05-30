import { GlassCard } from '@/components/ui/GlassCard';
import { RevealOnScroll } from '@/components/animations/RevealOnScroll';

const SECTIONS = [
  {
    title: '1. Acceptance of Terms',
    content: `By accessing or using the QuickXKart website, mobile application, or any related services (collectively, the "Platform"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, you must not use the Platform.

These Terms constitute a legally binding agreement between you and QuickXKart Private Limited (CIN: U47912UW2026PTC249762), a company incorporated in India under the Companies Act, 2013, with registered office at Desk No. WSA006, B-128, First Floor, Sector-2, Noida, Gautam Buddha Nagar, Uttar Pradesh – 201301.`,
  },
  {
    title: '2. Eligibility',
    content: `To use the Platform, you must:
• Be at least 18 years of age, or be accessing the Platform under the supervision of a parent or legal guardian
• Have the legal capacity to enter into a binding contract under Indian law
• Not be barred from receiving services under applicable law

By creating an account, you represent and warrant that all information you provide is accurate and current.`,
  },
  {
    title: '3. Account Registration & Security',
    content: `• You are responsible for maintaining the confidentiality of your account credentials
• You must notify us immediately at management@quickxkart.com of any unauthorised use of your account
• We reserve the right to suspend or terminate accounts that violate these Terms, engage in fraudulent activity, or abuse our platform
• One person may not maintain multiple accounts; duplicate accounts are subject to immediate termination`,
  },
  {
    title: '4. Orders & Pricing',
    content: `• All prices are displayed in Indian Rupees (INR) and include applicable GST
• We reserve the right to modify prices at any time without prior notice; confirmed orders will be honoured at the price shown at checkout
• An order is confirmed only upon successful payment authorisation or COD confirmation — we may cancel orders due to pricing errors, stock unavailability, or suspected fraud
• We are not liable for typographical errors in product descriptions or prices`,
  },
  {
    title: '5. Returns, Cancellations & Refunds',
    content: `• Returns are governed by our Returns Policy, incorporated herein by reference
• Cancellations may be made within 1 hour of placing an order; after dispatch, cancellation is not possible
• Refunds are processed within 5–7 business days for prepaid orders; COD refunds are issued to a bank account within 7 days
• Disputes relating to orders must be raised within 30 days of the expected delivery date`,
  },
  {
    title: '6. Prohibited Conduct',
    content: `You agree not to:
• Use the Platform for any unlawful purpose or in violation of any applicable law
• Attempt to gain unauthorised access to our systems or another user's account
• Upload or transmit viruses, malware, or any code of a destructive nature
• Use automated tools (scrapers, bots, crawlers) to access the Platform without our written consent
• Post false, misleading, or defamatory content in reviews or on any part of the Platform
• Resell or commercially exploit Platform content without our prior written consent`,
  },
  {
    title: '7. Intellectual Property',
    content: `All content on the Platform — including text, images, logos, trademarks, and software — is the exclusive property of QuickXKart Private Limited or its licensors. You may not reproduce, distribute, modify, or create derivative works without our prior written consent.

Product images provided by artisan partners remain their intellectual property; we hold a license to display them on the Platform.`,
  },
  {
    title: '8. Limitation of Liability',
    content: `To the maximum extent permitted by applicable law:
• QuickXKart is not liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the Platform
• Our aggregate liability for any claim arising out of or related to these Terms shall not exceed the amount you paid for the relevant order in the preceding 6 months
• We do not guarantee uninterrupted or error-free service; scheduled and unscheduled downtime may occur`,
  },
  {
    title: '9. Governing Law & Dispute Resolution',
    content: `These Terms are governed by the laws of India. Any dispute arising under or in connection with these Terms shall be subject to the exclusive jurisdiction of the courts in Gautam Buddha Nagar, Uttar Pradesh, India.

We encourage you to contact us first at management@quickxkart.com; most disputes can be resolved without litigation. If mediation fails, disputes shall be resolved by arbitration in accordance with the Arbitration and Conciliation Act, 1996.`,
  },
  {
    title: '10. Changes to Terms',
    content: `We may amend these Terms at any time. We will provide at least 14 days' notice of material changes via email or site notification. Continued use of the Platform after the effective date of changes constitutes your acceptance of the revised Terms.

For questions about these Terms, contact management@quickxkart.com.`,
  },
];

export default function Terms() {
  return (
    <div>
      <section className="relative isolate" style={{ minHeight: '260px' }}>
        <div className="absolute inset-0 bg-gradient-to-b from-[color:var(--color-bg-deep)]/20 to-[color:var(--color-bg-deep)]" />
        <div className="container-q relative z-10 flex min-h-[260px] flex-col justify-center py-16">
          <RevealOnScroll direction="up">
            <p className="text-label-mono text-[color:var(--color-gold-light)]">Legal</p>
            <h1 className="mt-3 font-[family-name:var(--font-display)] text-5xl uppercase tracking-tight text-white md:text-6xl">
              Terms of Service
            </h1>
            <p className="mt-4 max-w-[600px] text-[color:var(--color-text-secondary)]">
              Effective date: 1 January 2026 · Last updated: 11 May 2026
            </p>
            <p className="mt-2 max-w-[600px] text-[color:var(--color-text-secondary)]">
              Please read these Terms carefully before using the QuickXKart platform. By using our services, you agree to be bound by these Terms.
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
