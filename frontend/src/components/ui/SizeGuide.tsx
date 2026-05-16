import { useState } from 'react';
import { Modal } from './Modal';

interface SizeGuideProps {
  className?: string;
}

const ROWS: Array<{ size: string; bust: string; waist: string; hip: string }> = [
  { size: 'XS', bust: '32"', waist: '26"', hip: '35"' },
  { size: 'S',  bust: '34"', waist: '28"', hip: '37"' },
  { size: 'M',  bust: '36"', waist: '30"', hip: '39"' },
  { size: 'L',  bust: '38"', waist: '32"', hip: '41"' },
  { size: 'XL', bust: '40"', waist: '34"', hip: '43"' },
  { size: 'XXL', bust: '42"', waist: '36"', hip: '45"' },
];

export function SizeGuide({ className }: SizeGuideProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          className ??
          'inline-flex items-center gap-1.5 text-[12px] font-[family-name:var(--font-label)] uppercase tracking-[0.12em] text-[color:var(--color-brand-magenta-light)] underline-offset-4 hover:underline'
        }
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M2 8 L4 8 L4 16 L2 16 Z M22 8 L20 8 L20 16 L22 16 Z" />
          <line x1="4" y1="12" x2="20" y2="12" />
        </svg>
        Size Guide
      </button>
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Size Guide" size="md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 text-[11px] uppercase tracking-[0.12em] text-[color:var(--color-text-muted)] font-[family-name:var(--font-label)]">
              <tr>
                <th className="py-3 pr-4">Size</th>
                <th className="py-3 px-4">Bust</th>
                <th className="py-3 px-4">Waist</th>
                <th className="py-3 px-4">Hip</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {ROWS.map((r) => (
                <tr key={r.size} className="text-white">
                  <td className="py-3 pr-4 font-[family-name:var(--font-label)]">{r.size}</td>
                  <td className="py-3 px-4">{r.bust}</td>
                  <td className="py-3 px-4">{r.waist}</td>
                  <td className="py-3 px-4">{r.hip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-6 text-xs text-[color:var(--color-text-muted)]">
          Measurements are body measurements, not garment dimensions. Allow 1–2" ease for comfort.
        </p>
      </Modal>
    </>
  );
}
