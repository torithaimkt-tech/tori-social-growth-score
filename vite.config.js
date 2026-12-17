import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3080'
    }
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    // the landing clip's opening pictures go inside the script; everything else keeps Vite's default
    assetsInlineLimit: (file) => (/landing[\\/]open[\\/]/.test(file) ? true : undefined),
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        salespage: path.resolve(__dirname, 'salespage.html'),
        landing: path.resolve(__dirname, 'landing.html')
      }
    }
  }
});
