import { useMemo } from 'react'
import { useEstado } from '../estado.js'
import { fmt, pct, signo, unidad } from '../lib/formato.js'
import { describirFiltro } from '../lib/datos.js'
import Cifra from './Cifra.jsx'

export default function Indicadores() {
  const { vista, anio, region, dep, datos, reducido } = useEstado()

  const k = useMemo(() => {
    const suma = (a) => {
      let t = 0
      let p = 0
      for (const f of vista.g) if (f.a === a) { t += f.t; p += f.p }
      return { t, p }
    }
    const actual = suma(anio)
    const previo = suma(anio - 1)
    let total = 0
    let clasif = 0
    for (const f of vista.c) {
      if (f.a !== anio) continue
      total += f.org + f.pla + f.car + f.vid + f.otr
      clasif += f.org + f.pla + f.car + f.vid
    }
    return { ...actual, previo: previo.t, total, clasif, kg: actual.p ? (actual.t * 1000) / (actual.p * 365) : 0 }
  }, [vista.g, vista.c, anio])

  const u = unidad(k.t)
  const hayComp = k.total > 0
  const cambio = k.previo ? (k.t / k.previo - 1) * 100 : null

  const tarjetas = [
    {
      color: 'var(--verde)', etiqueta: 'Toneladas generadas', num: k.t / u.div, formato: (v) => fmt(v, u.dec), unidad: u.largo,
      nota: cambio === null ? 'Primer año de la serie' : `${signo(cambio)} frente a ${anio - 1}`,
    },
    { color: 'var(--rojo)', etiqueta: 'Población urbana', num: k.p, formato: (v) => fmt(Math.round(v)), unidad: 'habitantes', nota: 'Población que genera esta basura' },
    { color: 'var(--marron)', etiqueta: 'Por habitante al día', num: k.kg, formato: (v) => fmt(v, 2), unidad: 'kilogramos', nota: 'Toneladas entre población y días' },
    {
      color: 'var(--negro)', etiqueta: 'Toneladas clasificables', num: hayComp ? k.clasif / unidad(k.clasif).div : null, formato: (v) => fmt(v, unidad(k.clasif).dec),
      unidad: hayComp ? unidad(k.clasif).largo : '', nota: 'Orgánico, plástico, cartón y vidrio',
    },
    {
      color: 'var(--verde)', etiqueta: 'Parte clasificable', num: hayComp ? (k.clasif / k.total) * 100 : null, formato: (v) => pct(v), unidad: '',
      nota: hayComp ? 'Del total de residuos' : `La composición existe desde ${datos.aniosComp[0]}`,
    },
  ]

  return (
    <section className="indicadores" aria-labelledby="ind-t" style={{ '--acento': 'var(--negro)' }}>
      <div className="indicadores__interior">
        <h2 id="ind-t" className="indicadores__titulo">
          Resumen de {describirFiltro({ anio, region, dep })}
        </h2>
        <div className="indicadores__rejilla">
          {tarjetas.map((t) => (
            <div key={t.etiqueta} className="indicador" style={{ '--acento': t.color }}>
              <p className="indicador__etiqueta">{t.etiqueta}</p>
              <p className="indicador__valor">
                {t.num === null ? 'Sin dato' : <Cifra valor={t.num} formato={t.formato} reducido={reducido} />}
              </p>
              <p className="indicador__unidad">{t.unidad || 'del total'}</p>
              <p className="indicador__nota">{t.nota}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

