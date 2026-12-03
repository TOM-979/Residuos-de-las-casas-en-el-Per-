// Servidor local de la API para desarrollo (en Vercel no se usa: allí api/index.js es la función).
// Uso: "npm run api" en una terminal y "npm run dev" en otra; Vite redirige /api a este puerto.
import app from '../api/index.js'

const PUERTO = Number(process.env.PORT) || 3001

app.listen(PUERTO, () => {
  console.log(`API de Residuos en el Perú en http://localhost:${PUERTO}/api/salud`)
})
