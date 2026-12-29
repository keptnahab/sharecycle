import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// iOS installs the manifest's start_url ("/") and drops the "#p=" payload. A share link must
// therefore never see the manifest, not even briefly — so it is only added without that hash.
const manifestUnlessShared = {
  name: 'manifest-unless-shared',
  enforce: 'post',
  transformIndexHtml: {
    order: 'post',
    handler: html => html.replace(/<link rel="manifest"[^>]*>/, tag =>
      `<script>if(location.hash.indexOf("#p=")!==0)document.head.insertAdjacentHTML("beforeend",${JSON.stringify(tag)});</script>`)
  }
};

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: null, // registered in src/main.jsx
      includeAssets: [
        'apple-touch-icon.png',
        'favicon-32.png',
        'sharecycle-symbol.png'
      ],
      manifest: {
        name: 'ShareCycle – Cycle tracker',
        short_name: 'ShareCycle',
        description: 'Your private cycle calendar. No cloud, no accounts.',
        theme_color: '#1A111A',
        background_color: '#1A111A',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        lang: 'en',
        categories: ['health', 'lifestyle'],
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] }
            }
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gstatic-fonts-cache',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] }
            }
          }
        ]
      }
    }),
    manifestUnlessShared
  ],
  build: { outDir: 'dist', sourcemap: false }
});
