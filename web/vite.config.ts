import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/Aplicativo-Pregador-Completo/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Meu Púlpito',
        short_name: 'Meu Púlpito',
        description: 'Seu espaço pessoal para preparar e apresentar mensagens.',
        lang: 'pt-BR',
        theme_color: '#142238',
        background_color: '#f5f4ef',
        display: 'standalone',
        orientation: 'any',
        start_url: '/Aplicativo-Pregador-Completo/',
        scope: '/Aplicativo-Pregador-Completo/',
        icons: [
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }
        ]
      },
      workbox: {
        navigateFallback: 'index.html',
        globPatterns: ['**/*.{js,css,html,svg,ico,png,webmanifest}'],
        runtimeCaching: [
          {
            urlPattern: /\/data\/(onbv|jfaal)\.json$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'meu-pulpito-biblias-locais',
              expiration: { maxEntries: 2, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [200] }
            }
          },
          {
            urlPattern: /^https:\/\/api\.midvash\.com\/v1\//,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'meu-pulpito-bible-content',
              expiration: {
                maxEntries: 250,
                maxAgeSeconds: 60 * 60 * 24 * 365
              },
              cacheableResponse: { statuses: [200] }
            }
          }
        ]
      }
    })
  ]
});