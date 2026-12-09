
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],

    base: '/vagas/',

    server: {
      port: 3000,
      proxy: {
        '/gateway': {
          target: env.VITE_PROXY_TARGET || 'http://10.136.38.50:7531',
          changeOrigin: true,
          rewrite: (caminho) => caminho.replace(/^\/gateway/, ''),
        },
      },
    },

    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: './src/testes-setup.js',
    },
  };
});
