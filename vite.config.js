import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    // En local, /api va al servidor Express ("npm run api", puerto 3001).
    // Si no está corriendo, la página usa /datos.json como respaldo.
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (/[\/]node_modules[\/](react|react-dom|scheduler)[\/]/.test(id)) return 'react'
          if (/[\/]node_modules[\/](recharts|d3-[^\/]+|victory-vendor|lodash|recharts-scale|react-smooth|eventemitter3|decimal\.js-light|tiny-invariant|fast-equals|clsx|react-is|prop-types)[\/]/.test(id)) return 'graficos'
          return undefined
        },
      },
    },
    // TensorFlow.js + Teachable Machine (~930 kB) se cargan aparte y solo al llegar al clasificador.
    chunkSizeWarningLimit: 1000,
  },
})
