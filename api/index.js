// API mínima del proyecto (Express). En Vercel corre como función; en local, con "npm run api".
//   GET /api/datos    -> contenido de public/datos.json
//   GET /api/resumen  -> los 5 indicadores de 2024 (o de ?anio=AAAA)
//   GET /api/salud    -> { ok: true }
import { readFileSync } from 'node:fs'
import path from 'node:path'
import express from 'express'
import { calcularResumen } from '../src/lib/resumen.js'

const RUTA_DATOS = path.join(process.cwd(), 'public', 'datos.json')

// Se lee una vez por instancia y se guarda en memoria.
let cache = null
function leerDatos() {
  if (!cache) {
    const texto = readFileSync(RUTA_DATOS, 'utf8')
    cache = { texto, json: JSON.parse(texto) }
  }
  return cache
}

const app = express()
app.disable('x-powered-by')

app.get('/api/salud', (_req, res) => {
  res.json({ ok: true })
})

app.get('/api/datos', (_req, res) => {
  res.set('Cache-Control', 'public, max-age=0, s-maxage=86400, stale-while-revalidate=604800')
  res.type('application/json').send(leerDatos().texto)
})

app.get('/api/resumen', (req, res) => {
  const { json } = leerDatos()
  const anios = [...new Set(json.gen.a)]
  const pedido = req.query.anio === undefined ? 2024 : Number(req.query.anio)
  if (!Number.isInteger(pedido) || !anios.includes(pedido)) {
    res.status(400).json({ error: `Año no disponible. Usa uno entre ${Math.min(...anios)} y ${Math.max(...anios)}.` })
    return
  }
  res.set('Cache-Control', 'public, max-age=0, s-maxage=86400')
  res.json(calcularResumen(json, pedido))
})

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada. Prueba /api/datos, /api/resumen o /api/salud.' })
})

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: 'Error interno del servidor' })
})

export default app
