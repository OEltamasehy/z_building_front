import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // The browser only ever talks to this origin: /api is proxied to z_building_backend
  // (server-to-server, so CORS never applies). Production does the same with
  // vercel.json rewrites or nginx.conf. See src/config/api.ts.
  const proxyTarget = env.VITE_API_PROXY_TARGET || 'http://localhost:8000';

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    build: {
      // Vendor code in its own long-cached chunks; antd alone is ~1 MB minified.
      chunkSizeWarningLimit: 1200,
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
            antd: ['antd'],
            data: ['@tanstack/react-query', 'axios', 'dayjs', 'sonner'],
          },
        },
      },
    },
    server: {
      port: 5191,
      proxy: {
        '/api': {
          target: proxyTarget,
          changeOrigin: true,
          secure: true,
        },
      },
    },
  };
});
