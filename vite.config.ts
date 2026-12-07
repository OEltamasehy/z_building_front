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
      // One bundle, like reply24-admin. Don't split React into a manual chunk: the CommonJS
      // interop between react / react-dom chunks evaluates out of order and the app renders a
      // blank page ("reading '__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED'").
      chunkSizeWarningLimit: 1800,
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
