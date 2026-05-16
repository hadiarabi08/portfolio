import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // حل مشکل CSP برای react-spring در حالت توسعه
  server: {
    fs: {
      strict: false,
    },
  },
  // بهینه‌سازی بیلد برای جلوگیری از مشکلات احتمالی
  build: {
    target: 'esnext',
    chunkSizeWarningLimit: 1600,
  },
})