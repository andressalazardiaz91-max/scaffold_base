import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Crucial: base must match the subroute where Express serves this app
export default defineConfig({
  plugins: [react()],
  base: '/admin/',
  server: {
    // apps/shared vive fuera de esta app
    fs: { allow: ['..'] },
    proxy: { '/api': 'http://localhost:3000', '/burgers': 'http://localhost:3000' }
  }
});
