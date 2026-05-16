import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tailwindcss from '@tailwindcss/vite';
import glsl from 'vite-plugin-glsl';
import path from 'node:path';

const VENDOR_CHUNKS: Record<string, RegExp> = {
  'react-vendor': /[\\/]node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/,
  'query-vendor': /[\\/]node_modules[\\/](@tanstack[\\/]react-query|zustand|axios)[\\/]/,
  'three-vendor': /[\\/]node_modules[\\/](three|@react-three[\\/]fiber|@react-three[\\/]drei|@react-three[\\/]postprocessing|@react-spring[\\/]three|postprocessing|maath|meshline|mikktspace)[\\/]/,
  'spline-vendor': /[\\/]node_modules[\\/]@splinetool[\\/]/,
  'gsap-vendor': /[\\/]node_modules[\\/]gsap[\\/]/,
  'motion-vendor': /[\\/]node_modules[\\/](framer-motion|motion|lenis)[\\/]/,
  'forms-vendor': /[\\/]node_modules[\\/](react-hook-form|zod)[\\/]/,
};

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const apiBase = env.VITE_API_BASE_URL ?? 'http://localhost:5000/api/v1';
  const apiOrigin = (() => {
    try {
      return new URL(apiBase).origin;
    } catch {
      return 'http://localhost:5000';
    }
  })();

  return {
    plugins: [
      react(),
      tailwindcss(),
      glsl({
        include: [
          '**/*.glsl',
          '**/*.vert',
          '**/*.frag',
          '**/*.vert.glsl',
          '**/*.frag.glsl',
        ],
        warnDuplicatedImports: true,
        minify: mode === 'production',
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 5173,
      strictPort: false,
      host: true,
      proxy: {
        '/api/v1': {
          target: apiOrigin,
          changeOrigin: true,
          secure: false,
        },
      },
    },
    preview: {
      port: 5173,
    },
    build: {
      target: 'es2022',
      sourcemap: true,
      cssMinify: 'lightningcss',
      reportCompressedSize: false,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined;
            for (const [chunk, pattern] of Object.entries(VENDOR_CHUNKS)) {
              if (pattern.test(id)) return chunk;
            }
            return undefined;
          },
        },
      },
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'three',
        '@react-three/fiber',
        '@react-three/drei',
        '@react-spring/three',
      ],
      exclude: ['@react-three/postprocessing'],
    },
  };
});
