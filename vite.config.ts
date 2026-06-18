import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import UnoCSS from 'unocss/vite'
import { presetWind } from '@unocss/preset-wind'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  plugins: [
    vue(),
    UnoCSS({
      presets: [presetWind()],
    }),
  ],
  resolve: {
    alias: {
      '@designer': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
