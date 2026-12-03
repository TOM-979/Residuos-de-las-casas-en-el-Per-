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

// Paleta del sitio (igual que las variables de :root en styles.css).
export const PALETA = {
  fondo: '#F5EFE3',
  superficie: '#FBF8F1',
  borde: '#E2D8C6',
  texto: '#1F1A14',
  textoSuave: '#4A4036',
  verde: '#2E6B3F',
  rojo: '#A63A2B',
  marron: '#7A4E2D',
  negro: '#1C1C1C',
  otros: '#B8AC98',
}

export const REGIONES = [
  { id: 'Costa', color: PALETA.rojo },
  { id: 'Sierra', color: PALETA.marron },
  { id: 'Selva', color: PALETA.verde },
]
export const COLOR_REGION = Object.fromEntries(REGIONES.map((r) => [r.id, r.color]))

export const MATERIALES = [
  { id: 'org', nombre: 'Orgánico', color: PALETA.verde },
  { id: 'pla', nombre: 'Plástico', color: PALETA.rojo },
  { id: 'car', nombre: 'Cartón', color: PALETA.marron },
  { id: 'vid', nombre: 'Vidrio', color: PALETA.negro },
  { id: 'otr', nombre: 'Otros', color: PALETA.otros },
]
