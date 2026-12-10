import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'lucide-react']
          // Export libraries are not grouped by hand: they are loaded with a
          // dynamic import on first export. A manual group also pulled in jszip,
          // which the upload code needs at startup, and that forced the whole
          // ~1 MB group to preload with the page.
        }
      }
    }
  }
});
