// Formato peruano: coma para miles y punto para decimales (igual que el Colab y Power BI).
const cache = {}
const nf = (d) => (cache[d] ||= new Intl.NumberFormat('es-PE', { minimumFractionDigits: d, maximumFractionDigits: d }))

export const fmt = (n, d = 0) => nf(d).format(n)
export const pct = (n, d = 1) => `${fmt(n, d)} %`
export const signo = (n, d = 1) => `${n >= 0 ? '+' : '-'}${fmt(Math.abs(n), d)} %`

// Elige la unidad según el valor más grande para que los ejes se lean bien.
export function unidad(max) {
  if (max >= 1e6) return { div: 1e6, dec: 2, largo: 'millones de toneladas', eje: 'Millones de toneladas' }
  if (max >= 1e3) return { div: 1e3, dec: max < 1e5 ? 1 : 0, largo: 'miles de toneladas', eje: 'Miles de toneladas' }
  return { div: 1, dec: 0, largo: 'toneladas', eje: 'Toneladas' }
}

export const cantidad = (t, u) => `${fmt(t / u.div, u.dec)} ${u.largo}`
export const numero = (t, u) => fmt(t / u.div, u.dec)

export const REGIONES = [
  { id: 'Costa', color: '#0284c7' },
  { id: 'Sierra', color: '#b45309' },
  { id: 'Selva', color: '#15803d' },
]
export const COLOR_REGION = Object.fromEntries(REGIONES.map((r) => [r.id, r.color]))

export const MATERIALES = [
  { id: 'org', nombre: 'Orgánico', color: '#16a34a' },
  { id: 'pla', nombre: 'Plástico', color: '#2563eb' },
  { id: 'car', nombre: 'Cartón', color: '#92400e' },
  { id: 'vid', nombre: 'Vidrio', color: '#0d9488' },
  { id: 'otr', nombre: 'Otros', color: '#94a3b8' },
]
