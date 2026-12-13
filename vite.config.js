import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { createMessApiHandler } from './api/server.js';

const roomlyMessApiPlugin = () => {
  const apiHandler = createMessApiHandler();
  return {
    name: 'roomly-mess-rest-api',
    configureServer(server) {
      if (process.env.VITE_API_PROXY !== 'true') {
        server.middlewares.use('/api', apiHandler);
      }
    },
    configurePreviewServer(server) {
      if (process.env.VITE_API_PROXY !== 'true') {
        server.middlewares.use('/api', apiHandler);
      }
    },
  };
};

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), roomlyMessApiPlugin()],
  server: {
    port: 5173,
    host: true,
    proxy:
      process.env.VITE_API_PROXY === 'true'
        ? {
            '/api': {
              target: 'http://localhost:3001',
              changeOrigin: true,
            },
          }
        : undefined,
  },
});
