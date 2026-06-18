/// <reference types="vitest" />
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import UnoCSS from 'unocss/vite'
import { presetWind } from '@unocss/preset-wind'

export default defineConfig({
  plugins: [
    vue(),
    UnoCSS({
      presets: [presetWind()],
    }),
  ],
  test: {
    environment: 'happy-dom',
    globals: true,
  },
})
