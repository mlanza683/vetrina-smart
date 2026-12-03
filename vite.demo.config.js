import { defineConfig } from 'vite';
import tailwind from '@tailwindcss/vite';

export default defineConfig({
    root: 'demo',
    base: './',
    publicDir: false,
    plugins: [tailwind()],
    build: { outDir: '../demo-dist', emptyOutDir: true },
});
