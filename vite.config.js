import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react()],
    server: {
      port: 3000,
      // Em desenvolvimento, "/gateway/..." é repassado para o API Gateway (porta 7531).
      // Assim o navegador fala só com o próprio front e não depende de CORS.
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
