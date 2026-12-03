import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// En local, la API Express corre dentro del mismo servidor de Vite ("npm run dev" y "npm run preview"),
// así que no hace falta una segunda terminal. Los cambios en api/ requieren reiniciar el servidor.
async function montarApi(servidor) {
  const { default: api } = await import('./api/index.js')
  servidor.middlewares.use(api)
}

export default defineConfig({
  plugins: [react(), { name: 'api-local', configureServer: montarApi, configurePreviewServer: montarApi }],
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
