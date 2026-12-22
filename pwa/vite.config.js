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
        theme_color: '#0a1628',
        background_color: '#0a1628',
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
            urlPattern: ({ url }) => url.origin === 'https://wfswsrpwblisekfyxpnu.supabase.co'
              && url.pathname.startsWith('/storage/v1/object/public/media/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'supabase-media',
              expiration: { maxEntries: 200, maxAgeSeconds: 2592000 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: ({ url }) => url.origin === 'https://wfswsrpwblisekfyxpnu.supabase.co'
              && url.pathname.startsWith('/storage/v1/object/public/') && url.pathname.includes('/avatars/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'supabase-avatars',
              expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 * 7 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: ({ url }) => url.origin === 'https://wfswsrpwblisekfyxpnu.supabase.co'
              && url.pathname.startsWith('/storage/v1/object/public/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'supabase-images',
              expiration: { maxEntries: 150, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: ({ url }) => url.hostname.endsWith('.supabase.co')
              && (url.pathname.includes('/storage/v1/object/sign/media/')
                || url.pathname.includes('/storage/v1/render/image/sign/media/')),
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
