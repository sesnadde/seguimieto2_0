import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

/** Separa dependencias pesadas en paquetes propios para que la portada cargue rápido. */
const PAQUETES: Record<string, RegExp> = {
  react: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/,
  query: /node_modules[\\/]@tanstack[\\/]/,
  geo: /node_modules[\\/]d3-[a-z]+[\\/]/,
  supabase: /node_modules[\\/]@supabase[\\/]/,
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          for (const [nombre, patron] of Object.entries(PAQUETES)) if (patron.test(id)) return nombre;
          return undefined;
        },
      },
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
  },
});
