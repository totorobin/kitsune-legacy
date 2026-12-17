import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(),
    VitePWA({
      // 'prompt' : la nouvelle version attend l'accord de l'utilisateur (voir UpdatePrompt.vue)
      registerType: 'prompt',
      workbox: { maximumFileSizeToCacheInBytes: 10000000 },
      devOptions: {
        enabled: true
      } ,
      manifest: {
        name: 'Kitsune Legacy',
        short_name: 'Kitsune',
        description: 'Kitsune - Le jeu des nombres',
        icons: [
          {
            src: 'pwa-64x64.png',
            sizes: '64x64',
            type: 'image/png'
          },
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      }
    })
  ],
  base: './'
})
