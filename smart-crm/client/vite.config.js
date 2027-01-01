import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Vite configuration with React, Tailwind CSS v4 plugin, and dist build output
// React-ഉം Tailwind CSS-ഉം Vite-ൽ പ്രവർത്തിക്കാൻ configuration നൽകുന്നു
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    outDir: 'dist',
  },
});
