import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const isProd = mode === 'production';
  const base = env.VITE_BASE || '/';
  // Ícones do manifest relativos à base (gh-pages serve em /games-hub/)
  const iconPath = (name: string) => `${base.replace(/\/$/, '')}/pwa/${name}`;

  return {
    plugins: [
      react(),
      tailwindcss(),
      // PWA: service worker (Workbox), manifest, cache offline e instalável
      VitePWA({
        registerType: 'prompt',
        injectRegister: 'auto',
        includeAssets: ['favicon.svg', 'pwa/icon-192.png', 'pwa/icon-512.png', 'pwa/apple-touch-icon.png'],
        manifest: {
          name: 'Games-Hub',
          short_name: 'Games-Hub',
          description:
            'Plataforma multiplataforma do mundo dos games: notícias, detonados, fórum, quiz, batalhas 1v1 e ranking global.',
          theme_color: '#2563eb',
          background_color: '#0f0f1a',
          display: 'standalone',
          start_url: base,
          orientation: 'portrait',
          categories: ['games', 'entertainment'],
          lang: 'pt-BR',
          icons: [
            { src: iconPath('icon-192.png'), sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: iconPath('icon-512.png'), sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: iconPath('icon-512.png'), sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          // SPA: navegação usa o cache; APIs do backend NÃO são cacheadas
          navigateFallback: isProd ? `${base.replace(/\/$/, '')}/index.html` : null,
          navigateFallbackDenylist: [/^\/api\//, /^\/ws/],
          runtimeCaching: [
            // Imagens de conteúdo (posters/capas de jogos) — cache-first com revalidação
            {
              urlPattern: /\/(public\/)?pwa\/.*\.(?:png|jpg|jpeg|webp|svg)$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'static-images',
                expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 },
              },
            },
          ],
        },
        devOptions: {
          // PWA ativo em dev para testar instalação
          enabled: false,
        },
      }),
    ],
    // Dev: '/' — Prod (gh-pages): '/games-hub/' via VITE_BASE no .env
    base,
    server: {
      proxy: {
        // Backend local (server/ — Express + Socket.io na porta 3000)
        '/api': {
          target: 'http://localhost:3000',
          changeOrigin: true,
        },
        '/ws': {
          target: 'http://localhost:3000',
          ws: true,
          changeOrigin: true,
        },
      },
    },
  };
});
