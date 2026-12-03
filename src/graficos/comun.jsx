import { useId, useState } from 'react'
import Original from '../components/Original.jsx'
import { ORIGINALES } from '../data.js'
import { useEstado } from '../estado.js'
import { describirFiltro } from '../lib/datos.js'
import { PALETA } from '../lib/formato.js'

export const EJE = { fill: PALETA.textoSuave, fontSize: 12 }
export const EJE_FUERTE = { ...EJE, fill: PALETA.texto }
export const LINEA_EJE = { stroke: PALETA.otros }
export const REJILLA = PALETA.borde
export const CURSOR_BARRA = { fill: 'rgba(31, 26, 20, 0.06)' }

// Escala vertical u horizontal con marcas redondas y algo de espacio arriba para las etiquetas.
export function escala(max, maxIntervalos = 5) {
  if (!max || max <= 0) return { domain: [0, 1], ticks: [0, 1] }
  const e = 10 ** Math.floor(Math.log10(max))
  const pasos = [0.1, 0.2, 0.25, 0.5, 1, 2, 2.5, 5, 10].map((x) => x * e)
  const paso = pasos.find((q) => Math.ceil((max * 1.06) / q) <= maxIntervalos) ?? e * 10
  const tope = Math.ceil((max * 1.06) / paso) * paso
  const ticks = []
  for (let v = 0; v <= tope + paso / 1e6; v += paso) ticks.push(Number(v.toFixed(10)))
  return { domain: [0, tope], ticks }
}

export function Tip({ titulo, filas, pie }) {
  return (
    <div className="tip">
      {titulo && <p className="tip__titulo">{titulo}</p>}
      {filas.map((f, i) => (
        <p key={i} className="tip__fila">
          {f.color && <span className="tip__punto" style={{ background: f.color }} aria-hidden="true" />}
          <span>{f.etiqueta}</span>
          <strong>{f.valor}</strong>
        </p>
      ))}
      {pie && <p className="tip__pie">{pie}</p>}
    </div>
  )
}

export function Vacio({ children }) {
  return <p className="vacio">{children}</p>
}

function Tabla({ columnas, filas }) {
  return (
    <div className="tabla">
      <table>
        <thead>
          <tr>
            {columnas.map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map((f, i) => (
            <tr key={i}>
              {f.map((v, j) => (
                <td key={j}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// Tarjeta de gráfico. Abre en el original de Matplotlib; la pestaña "Interactivo" muestra la versión con filtros.
export function Tarjeta({ n, titulo, sub, lectura, ancho = 'medio', ayuda, tabla, controles, children }) {
  const { anio, region, dep, hayFiltros } = useEstado()
  const id = useId()
  const [modo, setModo] = useState('colab')
  const filtro = `${anio}|${region}|${dep}`
  const [filtroVisto, setFiltroVisto] = useState(filtro)

  // La imagen del Colab no cambia con los filtros: al filtrar se pasa a la versión interactiva.
  if (filtro !== filtroVisto) {
    setFiltroVisto(filtro)
    if (hayFiltros) setModo('web')
  }

  const original = ORIGINALES[n]
  const esColab = modo === 'colab'
  const encabezado = esColab ? original.titulo : titulo
  const detalle = esColab ? 'Fase 1, Matplotlib' : (sub ?? describirFiltro({ anio, region, dep }))

  return (
    <article className={`grafico grafico--${ancho}`} aria-labelledby={`${id}-t`}>
      <header className="grafico__cabeza">
        <h3 id={`${id}-t`}>{encabezado}</h3>
        <p className="grafico__sub">Gráfico {n} · {detalle}</p>
      </header>
      <div className="grafico__barra">
        <div className="vista" role="group" aria-label={`Versión del gráfico ${n}`} data-modo={modo}>
          <button type="button" aria-pressed={esColab} onClick={() => setModo('colab')}>
            Original de Colab
          </button>
          <button type="button" aria-pressed={!esColab} onClick={() => setModo('web')}>
            Interactivo
          </button>
        </div>
        {!esColab && controles && <div className="grafico__controles">{controles}</div>}
      </div>
      <div
        key={modo} className="grafico__lienzo" role="group"
        aria-label={esColab ? `Gráfico original: ${original.titulo}` : `${titulo}. ${lectura}`}
      >
        {esColab ? <Original datos={original} /> : <div className="grafico__vivo">{children}</div>}
      </div>
      <div className="grafico__texto">
        {esColab ? (
          <>
            <p className="grafico__lectura">{original.texto}</p>
            <p className="grafico__ayuda">Imagen fija del Colab. Para usar los filtros, abre la pestaña Interactivo.</p>
          </>
        ) : (
          <>
            <p className="grafico__lectura">{lectura}</p>
            {ayuda && <p className="grafico__ayuda">{ayuda}</p>}
            {tabla && (
              <details className="grafico__datos">
                <summary>Ver los datos en tabla</summary>
                <Tabla columnas={tabla.columnas} filas={tabla.filas} />
              </details>
            )}
          </>
        )}
      </div>
    </article>
  )
}
