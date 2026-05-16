import { useEffect, useRef, type CSSProperties } from 'react';
import { cn } from '@/lib/cn';
import { prefersReducedMotion } from '@/lib/lenis';

interface TextScrambleProps {
  text: string;
  /** Trigger immediately on mount or only on hover (default 'hover'). */
  trigger?: 'mount' | 'hover';
  /** Frame interval (ms). Lower = faster scramble. */
  speed?: number;
  /** Duration each char "settles" before moving on. */
  resolveDelay?: number;
  className?: string;
  as?: 'span' | 'div' | 'a';
  href?: string;
  style?: CSSProperties;
  onClick?: () => void;
}

const CHARS = '!<>-_\\/[]{}—=+*^?#________ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * Scrambles into the target text — one of the most-loved nav-link micro-interactions.
 * PRD §10.3 calls for "100ms per char" — implementation runs a continuous frame
 * loop that progressively reveals correct characters.
 *
 * Each visible character moves through 3-5 random glyphs before locking in.
 */
export function TextScramble({
  text,
  trigger = 'hover',
  speed = 28,
  resolveDelay = 70,
  className,
  as: Tag = 'span',
  href,
  style,
  onClick,
}: TextScrambleProps) {
  const ref = useRef<HTMLElement | null>(null);

  const animate = () => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      el.textContent = text;
      return;
    }
    let frame = 0;
    const length = text.length;
    const queue: Array<{ from: string; to: string; start: number; end: number; char?: string }> = [];

    for (let i = 0; i < length; i++) {
      const from = (el.textContent ?? '')[i] ?? ' ';
      const to = text[i] ?? ' ';
      const start = Math.floor(Math.random() * (resolveDelay / speed));
      const end = start + Math.floor(Math.random() * 4) + 3;
      queue.push({ from, to, start, end });
    }

    let raf = 0;
    const tick = () => {
      let output = '';
      let complete = 0;
      for (const item of queue) {
        if (frame >= item.end) {
          complete++;
          output += item.to;
        } else if (frame >= item.start) {
          if (!item.char || Math.random() < 0.3) {
            item.char = CHARS[Math.floor(Math.random() * CHARS.length)] ?? '·';
          }
          output += `<span style="opacity:.6">${item.char}</span>`;
        } else {
          output += item.from;
        }
      }
      el.innerHTML = output;
      if (complete === length) {
        cancelAnimationFrame(raf);
      } else {
        frame++;
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  };

  useEffect(() => {
    if (trigger === 'mount') {
      const cleanup = animate();
      return cleanup;
    }
    const el = ref.current;
    if (!el) return;
    const onEnter = () => animate();
    el.addEventListener('mouseenter', onEnter);
    el.addEventListener('focus', onEnter);
    return () => {
      el.removeEventListener('mouseenter', onEnter);
      el.removeEventListener('focus', onEnter);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger, text]);

  const props = {
    ref: ref as never,
    className: cn(className),
    style,
    onClick,
    ...(Tag === 'a' && href ? { href } : {}),
  };

  return <Tag {...props}>{text}</Tag>;
}
