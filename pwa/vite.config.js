import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/GymApp/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifestFilename: 'manifest.json',
      includeAssets: ['icons/favicon-32.png', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'Axia',
        short_name: 'Axia',
        description: 'Entraînez-vous ensemble avec Axia.',
        theme_color: '#1e6fff',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/GymApp/',
        scope: '/GymApp/',
        icons: [
          { src: '/GymApp/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/GymApp/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/GymApp/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
        ],
      },
      workbox: {
        navigateFallback: '/GymApp/index.html',
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.hostname.endsWith('.supabase.co')
              && url.pathname.includes('/storage/v1/object/sign/media/'),
            handler: 'NetworkOnly',
          },
          {
            urlPattern: /^https:\/\/.*\.(?:png|jpg|jpeg|webp|gif|avif)(?:\?.*)?$/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'axia-images',
              expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
        ],
      },
    }),
  ],
});
