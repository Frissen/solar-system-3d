import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Конфигурация Vite с поддержкой React и Tailwind CSS v4
// base нужен для корректной работы ассетов на GitHub Pages (подкаталог /solar-system-3d/)
export default defineConfig({
  base: '/solar-system-3d/',
  plugins: [react(), tailwindcss()],
  build: {
    // Оптимизация чанков для быстрой загрузки 3D-движка
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three'
          if (id.includes('node_modules/@react-three')) return 'r3f'
        },
      },
    },
  },
})
