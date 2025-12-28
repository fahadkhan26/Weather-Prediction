import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  
  // THIS SECTION IS NEW
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000', // Forward to Django
        changeOrigin: true,
        secure: false,
      }
    }
  },
  
  build: {
    manifest: true,
    outDir: '../static/dist', 
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: './src/main.jsx', 
      },
    },
  },
  base: '/static/dist/',
})