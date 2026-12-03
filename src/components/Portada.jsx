import { CIFRAS, MARCA, SERIE } from '../data.js'
import { Logo } from './Barra.jsx'

const ANCHO = 560
const ALTO = 220
const MARGEN = { izq: 8, der: 8, arr: 24, aba: 30 }

function Linea() {
  const min = 4.5
  const max = 6.5
  const x = (i) => MARGEN.izq + (i * (ANCHO - MARGEN.izq - MARGEN.der)) / (SERIE.length - 1)
  const y = (v) => MARGEN.arr + ((max - v) * (ALTO - MARGEN.arr - MARGEN.aba)) / (max - min)
  const puntos = SERIE.map((p, i) => `${x(i).toFixed(1)},${y(p.valor).toFixed(1)}`)
  const ultimo = SERIE[SERIE.length - 1]
  const base = ALTO - MARGEN.aba

  return (
    <svg
      className="linea"
      viewBox={`0 0 ${ANCHO} ${ALTO}`}
      role="img"
      aria-label="Línea que sube de 4.83 millones de toneladas en 2014 a 6.30 millones en 2024."
    >
      <line x1={MARGEN.izq} x2={ANCHO - MARGEN.der} y1={base} y2={base} className="linea__base" />
      <polygon
        className="linea__area"
        points={`${MARGEN.izq},${base} ${puntos.join(' ')} ${x(SERIE.length - 1)},${base}`}
      />
      <polyline className="linea__trazo" points={puntos.join(' ')} pathLength="1" />
      <circle className="linea__punto" cx={x(0)} cy={y(SERIE[0].valor)} r="5" />
      <circle className="linea__punto linea__punto--final" cx={x(SERIE.length - 1)} cy={y(ultimo.valor)} r="6" />
      <text x={MARGEN.izq} y={ALTO - 8} className="linea__anio">2014</text>
      <text x={ANCHO - MARGEN.der} y={ALTO - 8} className="linea__anio" textAnchor="end">2024</text>
    </svg>
  )
}

export default function Portada() {
  return (
    <section className="portada" id="inicio" aria-labelledby="titulo" style={{ '--acento': 'var(--negro)' }}>
      <div className="portada__interior">
        <div className="portada__texto">
          <p className="portada__marca">
            <Logo className="portada__logo" />
            Proyecto de clasificación de residuos
          </p>
          <h1 id="titulo">{MARCA.nombre}</h1>
          <p className="portada__subtitulo">{MARCA.periodo}</p>
          <p className="portada__bajada">
            La basura doméstica creció 30 % en diez años. Estos 10 gráficos muestran cuánta se genera, de
            qué está hecha y dónde se concentra, para justificar un clasificador de residuos en una ciudad
            inteligente.
          </p>
          <div className="portada__acciones">
            <a className="boton boton--oscuro" href="#crecimiento">
              Ver los gráficos
            </a>
            <a className="boton boton--verde" href="#clasificador">
              Probar el clasificador
            </a>
            <a className="boton boton--borde" href="#problema">
              Entender el problema
            </a>
          </div>
        </div>

        <div className="portada__cifra" aria-labelledby="cifra-titulo">
          <p id="cifra-titulo" className="cifra__etiqueta">
            Millones de toneladas al año
          </p>
          <p className="cifra__valor">
            <span>4.83</span>
            <svg viewBox="0 0 40 16" aria-hidden="true" className="cifra__flecha">
              <path d="M1 8h36m-7-6 7 6-7 6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>6.30</span>
          </p>
          <p className="cifra__anios">de 2014 a 2024</p>
          <Linea />
        </div>
      </div>

      <dl className="resumen">
        {CIFRAS.map((c) => (
          <div key={c.valor} className="resumen__dato">
            <dt>{c.valor}</dt>
            <dd>{c.texto}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
