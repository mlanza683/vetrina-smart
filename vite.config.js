import { defineConfig } from 'vite';
import tailwind from '@tailwindcss/vite';

export default defineConfig({
    plugins: [tailwind()],
    publicDir: false,
    build: {
        outDir: 'public/build',
        manifest: 'manifest.json',
        rollupOptions: { input: 'resources/js/app.jsx' },
    },
    base: '/build/',
});
