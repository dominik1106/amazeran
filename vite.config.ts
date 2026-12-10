import { defineConfig } from 'vite';

export default defineConfig({
  publicDir: 'static',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true,
    minify: false,
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: 'amazeran' },
    target: 'esnext',
  },
});
