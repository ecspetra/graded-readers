import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Запросы к Django идут через dev-сервер Vite: один origin, без CORS
    proxy: {
      '/_allauth': 'http://localhost:8000',
      '/api': 'http://localhost:8000',
      // Обложки, файлы книг и картинки текста отдаёт Django
      '/media': 'http://localhost:8000',
    },
  },
})
