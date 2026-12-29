import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// With the main manifest iOS installs start_url ("/") and drops the share link's fragment.
// Share links therefore get partner.webmanifest, which has no start_url: the installed app
// opens the page URL. It keeps display:standalone, which iOS 16–18 require for push.
const manifestForShares = {
  name: 'manifest-for-shares',
  enforce: 'post',
  transformIndexHtml: {
    order: 'post',
    handler: html => html.replace(/<link rel="manifest"[^>]*>/,
      `<script>document.head.insertAdjacentHTML("beforeend",'<link rel="manifest" href="/'+(/^#[ps]=/.test(location.hash)?"partner":"manifest")+'.webmanifest">');</script>`)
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
        description: 'Your private cycle calendar. No accounts, sharing is end-to-end encrypted.',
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
        importScripts: ['push-sw.js'],
        globIgnores: ['push-sw.js'],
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
    manifestForShares
  ],
  build: { outDir: 'dist', sourcemap: false }
});
