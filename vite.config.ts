import chat from './api/jaguarcin'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => ({ plugins: [{
  name: 'jaguarcin-local-api',
  configureServer(server) {
    const env = loadEnv(mode, process.cwd(), 'GROQ_')
    for (const name of ['GROQ_API_KEY', 'GROQ_MODEL']) {
      if (env[name]) process.env[name] ??= env[name]
    }
    server.middlewares.use('/api/jaguarcin', (req, res) => { void chat(req, res) })
  }
}, react(), tailwindcss(), VitePWA({
  registerType: 'prompt', includeAssets: ['favicon.svg', 'icons/*.png'],
  manifest: {
    id: '/', name: 'EcoUAM — Conoce y cuida nuestros espacios verdes', short_name: 'EcoUAM',
    description: 'Proyecto académico independiente de educación ambiental.', lang: 'es',
    start_url: '/', scope: '/', display: 'standalone', background_color: '#f7f9f6', theme_color: '#245844',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  },
  workbox: { maximumFileSizeToCacheInBytes: 2300000, globPatterns: ['**/*.{js,css,html,svg,woff2}'], navigateFallback: '/index.html', cleanupOutdatedCaches: true, runtimeCaching: [{ urlPattern: ({request, sameOrigin}) => sameOrigin && request.destination === 'image', handler: 'CacheFirst', options: { cacheName: 'ecouam-fotos-v1', expiration: { maxEntries: 50, maxAgeSeconds: 2592000 } } }] },
  devOptions: { enabled: false },
})] }))
