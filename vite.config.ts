import { defineConfig } from 'vite'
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
})
