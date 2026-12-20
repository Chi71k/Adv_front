import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';
import { fileURLToPath, URL } from 'node:url';

const API_PROXY = { '/api': 'http://localhost:4000' };

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    // ANALYZE=<label> npm run build -> interactive treemap of the bundle (perf/results/).
    process.env.ANALYZE &&
      visualizer({
        filename: `perf/results/bundle-${process.env.ANALYZE}-treemap.html`,
        template: 'treemap',
        gzipSize: true,
        title: `FraudShield bundle (${process.env.ANALYZE})`,
      }),
  ].filter(Boolean),
  resolve: {
    alias: [
      // "@/..." always points to src/, so imports do not depend on file depth
      { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) },
      // `vite build --mode profile`: production build that still reports <Profiler> timings
      // (React strips them from the normal production build). Used only by perf/ scripts.
      ...(mode === 'profile' ? [{ find: /^react-dom$/, replacement: 'react-dom/profiling' }] : []),
    ],
  },
  build: {
    outDir: mode === 'profile' ? 'dist-profile' : 'dist',
  },
  server: {
    port: 5173,
    // Dev proxy: the SPA calls relative "/api", Vite forwards it to the mock server.
    // In production the same path would be routed to the real backend / ML service.
    proxy: API_PROXY,
  },
  // `vite preview` serves the production build; it needs the same proxy for benchmarks.
  preview: { port: 4173, proxy: API_PROXY },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    include: ['src/**/*.test.{js,jsx}', 'mock-server/**/*.test.js'],
  },
}));
