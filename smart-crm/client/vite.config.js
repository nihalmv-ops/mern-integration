import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Vite configuration with React and Tailwind CSS v4 plugin
// React-ഉം Tailwind CSS-ഉം Vite-ൽ പ്രവർത്തിക്കാൻ configuration നൽകുന്നു
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
