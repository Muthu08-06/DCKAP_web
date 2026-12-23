import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/DCKAP_web/',
  plugins: [react()],
});
