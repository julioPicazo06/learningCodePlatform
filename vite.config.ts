import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// base relativo: funciona en GitHub Pages (project site) y en cualquier hosting estático.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Archivos separados: las librerías y cada curso se cachean por separado y cambian con distinta frecuencia.
        manualChunks(id) {
          if (id.includes('node_modules')) return id.includes('prismjs') ? 'prism' : 'vendor';
          const course = /src\/courses\/(swift|kotlin|react-ts)\//.exec(id);
          return course ? `curso-${course[1]}` : undefined;
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    css: false,
    testTimeout: 30000,
  },
});
