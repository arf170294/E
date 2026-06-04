import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react(), tailwindcss()],
    define: {
      'process.env.DEPRECATED_PROVIDER_API_KEY': JSON.stringify(env.DEPRECATED_PROVIDER_API_KEY),
      'process.env.SUPER_ADMIN_EMAIL': JSON.stringify(env.SUPER_ADMIN_EMAIL || 'super@edya.ai'),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
        fs: path.resolve(__dirname, 'src/runtime/model-routing/node-mock.ts'),
        path: path.resolve(__dirname, 'src/runtime/model-routing/node-mock.ts'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
