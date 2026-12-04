import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// base relativo: funciona en GitHub Pages (project site) y en cualquier hosting estático.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 900 },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    css: false,
    testTimeout: 30000,
  },
});
