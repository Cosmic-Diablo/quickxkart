/**
 * Tailwind v4 — primary configuration is CSS-first (see src/styles/globals.css
 * @theme block). This file exists only to declare content sources for any
 * tooling that relies on the legacy config shape.
 */
import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{ts,tsx,js,jsx,html,css}',
  ],
};

export default config;
