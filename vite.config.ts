import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss()],
  // Expose GA4_* to the client so `.env` can use the plain `GA4_PROPERTY` name.
  envPrefix: ['VITE_', 'GA4_'],
  build: {
    rollupOptions: {
      output: isSsrBuild
        ? {}
        : {
            manualChunks: {
              react: ['react', 'react-dom'],
              motion: ['framer-motion'],
              validation: ['zod'],
              i18n: ['./src/i18n/translate.ts'],
              site: [
                './src/app/site/SiteShell.tsx',
                './src/app/site/pages/HomePage.tsx',
                './src/app/site/pages/FeaturesPage.tsx',
                './src/app/site/pages/BlogPage.tsx',
                './src/app/site/pages/PricingPage.tsx',
              ],
            },
          },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
}));
