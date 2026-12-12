import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  output: 'static',
  build: {
    format: 'directory'
  },
  vite: {
    // apps/shared vive fuera de esta app
    server: { fs: { allow: ['..'] } }
  }
});
