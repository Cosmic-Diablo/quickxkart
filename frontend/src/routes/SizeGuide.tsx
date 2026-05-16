import { useState } from 'react';
import { GlassCard } from '@/components/ui/GlassCard';
import { RevealOnScroll } from '@/components/animations/RevealOnScroll';
import { cn } from '@/lib/cn';

type Tab = 'men' | 'women' | 'kids';

const MEN_SIZES = [
  { size: 'XS', chest: '34–35"', waist: '28–29"', hip: '35–36"', shoulder: '16.5"' },
  { size: 'S', chest: '36–37"', waist: '30–31"', hip: '37–38"', shoulder: '17"' },
  { size: 'M', chest: '38–39"', waist: '32–33"', hip: '39–40"', shoulder: '17.5"' },
  { size: 'L', chest: '40–41"', waist: '34–35"', hip: '41–42"', shoulder: '18"' },
  { size: 'XL', chest: '42–43"', waist: '36–37"', hip: '43–44"', shoulder: '18.5"' },
  { size: 'XXL', chest: '44–46"', waist: '38–40"', hip: '45–47"', shoulder: '19"' },
  { size: 'XXXL', chest: '48–50"', waist: '42–44"', hip: '49–51"', shoulder: '20"' },
];

const WOMEN_SIZES = [
  { size: 'XS', bust: '32"', waist: '26"', hip: '35"', length: '52"' },
  { size: 'S', bust: '34"', waist: '28"', hip: '37"', length: '53"' },
  { size: 'M', bust: '36"', waist: '30"', hip: '39"', length: '54"' },
  { size: 'L', bust: '38"', waist: '32"', hip: '41"', length: '55"' },
  { size: 'XL', bust: '40"', waist: '34"', hip: '43"', length: '56"' },
  { size: 'XXL', bust: '42"', waist: '36"', hip: '45"', length: '57"' },
];

const KIDS_SIZES = [
  { size: 'XS', age: '3–4 years', height: '98–104 cm', chest: '22"', waist: '20"' },
  { size: 'S', age: '5–6 years', height: '110–116 cm', chest: '23"', waist: '21"' },
  { size: 'M', age: '7–8 years', height: '122–128 cm', chest: '25"', waist: '22"' },
  { size: 'L', age: '9–10 years', height: '134–140 cm', chest: '27"', waist: '23"' },
  { size: 'XL', age: '11–12 years', height: '146–152 cm', chest: '29"', waist: '25"' },
];

export default function SizeGuide() {
  const [tab, setTab] = useState<Tab>('men');

  return (
    <div>
      <section className="relative isolate" style={{ minHeight: '260px' }}>
        <div className="absolute inset-0 bg-gradient-to-b from-[color:var(--color-bg-deep)]/20 to-[color:var(--color-bg-deep)]" />
        <div className="container-q relative z-10 flex min-h-[260px] flex-col justify-center py-16">
          <RevealOnScroll direction="up">
            <p className="text-label-mono text-[color:var(--color-gold-light)]">Perfect Fit, Every Time</p>
            <h1 className="mt-3 font-[family-name:var(--font-display)] text-5xl uppercase tracking-tight text-white md:text-6xl">
              Size Guide
            </h1>
            <p className="mt-4 max-w-[600px] text-[color:var(--color-text-secondary)]">
              Find your perfect size with our detailed measurement charts. When in doubt, size up — all our items are eligible for free returns.
            </p>
          </RevealOnScroll>
        </div>
      </section>

      {/* How to measure */}
      <div className="container-q mb-10">
        <RevealOnScroll direction="up">
          <GlassCard className="p-8">
            <h2 className="mb-6 font-[family-name:var(--font-editorial)] text-xl text-white">How to Measure</h2>
            <div className="grid gap-6 sm:grid-cols-3 text-[14px]">
              <div>
                <p className="mb-2 font-semibold text-[color:var(--color-gold)]">Chest / Bust</p>
                <p className="leading-relaxed text-[color:var(--color-text-secondary)]">
                  Measure around the fullest part of your chest/bust, keeping the tape parallel to the ground. Keep it snug but not tight.
                </p>
              </div>
              <div>
                <p className="mb-2 font-semibold text-[color:var(--color-gold)]">Waist</p>
                <p className="leading-relaxed text-[color:var(--color-text-secondary)]">
                  Measure around the narrowest part of your natural waistline, typically 1 inch above your navel.
                </p>
              </div>
              <div>
                <p className="mb-2 font-semibold text-[color:var(--color-gold)]">Hip</p>
                <p className="leading-relaxed text-[color:var(--color-text-secondary)]">
                  Stand with feet together. Measure around the fullest part of your hips, approximately 8 inches below your waistline.
                </p>
              </div>
            </div>
          </GlassCard>
        </RevealOnScroll>
      </div>

      {/* Tabs */}
      <div className="container-q mb-6">
        <RevealOnScroll direction="up">
          <div className="flex gap-2 rounded-xl border border-white/[0.06] bg-white/[0.03] p-1.5 w-fit">
            {(['men', 'women', 'kids'] as Tab[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={cn(
                  'rounded-lg px-6 py-2.5 text-[13px] font-medium capitalize transition-all',
                  tab === t
                    ? 'bg-[color:var(--color-brand-magenta)] text-white'
                    : 'text-[color:var(--color-text-secondary)] hover:text-white'
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </RevealOnScroll>
      </div>

      {/* Size tables */}
      <div className="container-q mb-16">
        <RevealOnScroll direction="up">
          <GlassCard className="overflow-x-auto p-0">
            {tab === 'men' && (
              <table className="w-full text-[14px]">
                <thead>
                  <tr className="border-b border-white/[0.06]">
                    {['Size', 'Chest', 'Waist', 'Hip', 'Shoulder'].map((h) => (
                      <th key={h} className="px-6 py-4 text-left text-[12px] font-semibold uppercase tracking-widest text-[color:var(--color-gold)]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {MEN_SIZES.map((row, i) => (
                    <tr key={row.size} className={cn('border-b border-white/[0.04]', i % 2 === 0 && 'bg-white/[0.02]')}>
                      <td className="px-6 py-4 font-semibold text-[color:var(--color-brand-magenta)]">{row.size}</td>
                      <td className="px-6 py-4 text-white">{row.chest}</td>
                      <td className="px-6 py-4 text-white">{row.waist}</td>
                      <td className="px-6 py-4 text-white">{row.hip}</td>
                      <td className="px-6 py-4 text-white">{row.shoulder}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {tab === 'women' && (
              <table className="w-full text-[14px]">
                <thead>
                  <tr className="border-b border-white/[0.06]">
                    {['Size', 'Bust', 'Waist', 'Hip', 'Garment Length'].map((h) => (
                      <th key={h} className="px-6 py-4 text-left text-[12px] font-semibold uppercase tracking-widest text-[color:var(--color-gold)]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {WOMEN_SIZES.map((row, i) => (
                    <tr key={row.size} className={cn('border-b border-white/[0.04]', i % 2 === 0 && 'bg-white/[0.02]')}>
                      <td className="px-6 py-4 font-semibold text-[color:var(--color-brand-magenta)]">{row.size}</td>
                      <td className="px-6 py-4 text-white">{row.bust}</td>
                      <td className="px-6 py-4 text-white">{row.waist}</td>
                      <td className="px-6 py-4 text-white">{row.hip}</td>
                      <td className="px-6 py-4 text-white">{row.length}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {tab === 'kids' && (
              <table className="w-full text-[14px]">
                <thead>
                  <tr className="border-b border-white/[0.06]">
                    {['Size', 'Age', 'Height', 'Chest', 'Waist'].map((h) => (
                      <th key={h} className="px-6 py-4 text-left text-[12px] font-semibold uppercase tracking-widest text-[color:var(--color-gold)]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {KIDS_SIZES.map((row, i) => (
                    <tr key={row.size} className={cn('border-b border-white/[0.04]', i % 2 === 0 && 'bg-white/[0.02]')}>
                      <td className="px-6 py-4 font-semibold text-[color:var(--color-brand-magenta)]">{row.size}</td>
                      <td className="px-6 py-4 text-white">{row.age}</td>
                      <td className="px-6 py-4 text-white">{row.height}</td>
                      <td className="px-6 py-4 text-white">{row.chest}</td>
                      <td className="px-6 py-4 text-white">{row.waist}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </GlassCard>
        </RevealOnScroll>
      </div>

      {/* Fit guide */}
      <div className="container-q mb-20">
        <RevealOnScroll direction="up">
          <GlassCard className="p-8">
            <h2 className="mb-6 font-[family-name:var(--font-editorial)] text-xl text-white">Fit Guide</h2>
            <div className="grid gap-6 sm:grid-cols-3 text-[14px]">
              {[
                { name: 'Slim Fit', desc: 'Close to body. Ideal if you prefer a tailored, sharp silhouette. Size up if between sizes.' },
                { name: 'Regular Fit', desc: 'Classic comfortable fit with room to move. Most versatile — great for everyday wear.' },
                { name: 'Relaxed / Oversized', desc: 'Loose and roomy. Size down for a comfortable oversized look, or stick to your size for a baggy feel.' },
              ].map((fit) => (
                <div key={fit.name} className="rounded-lg border border-white/[0.08] p-5">
                  <p className="mb-2 font-semibold text-[color:var(--color-gold)]">{fit.name}</p>
                  <p className="leading-relaxed text-[color:var(--color-text-secondary)]">{fit.desc}</p>
                </div>
              ))}
            </div>
          </GlassCard>
        </RevealOnScroll>
      </div>
    </div>
  );
}
