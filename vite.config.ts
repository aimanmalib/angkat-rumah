import { defineConfig } from 'vite';

// base './' = the build works from any subfolder (itch.io zip, staging token path).
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    sourcemap: false,
  },
});
