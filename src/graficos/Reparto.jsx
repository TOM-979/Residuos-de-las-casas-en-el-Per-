import { useMemo, useState } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts'
import { useEstado } from '../estado.js'
import { MATERIALES, PALETA, REGIONES, cantidad, fmt, pct, unidad } from '../lib/formato.js'
import { Tarjeta, Vacio } from './comun.jsx'

function Anillo({ datos, colorDe, centro, subcentro, hover, onHover, onClick, reducido, opacidad }) {
  // El detalle del sector señalado va en el centro: una ventana flotante no cabe en el anillo y tapa el total.
  const activo = datos[hover]
  return (
    <div className="anillo">
      <div className="anillo__dibujo">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={datos} dataKey="valor" nameKey="nombre" innerRadius="62%" outerRadius="96%"
              startAngle={90} endAngle={-270} paddingAngle={2} stroke={PALETA.superficie} strokeWidth={2}
              isAnimationActive={!reducido} animationDuration={600}
              onMouseEnter={(_, i) => onHover(i)} onMouseLeave={() => onHover(null)}
              onClick={onClick ? (_, i) => onClick(datos[i]) : undefined}
            >
              {datos.map((d, i) => (
                <Cell
                  key={d.nombre} fill={colorDe(d)} cursor={onClick ? 'pointer' : 'default'}
                  fillOpacity={opacidad(d, i, hover)}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="anillo__centro" aria-hidden="true">
          <strong>{activo ? pct(activo.parte) : centro}</strong>
          <span>{activo ? activo.nombre : subcentro}</span>
        </div>
      </div>
    </div>
  )
}

/* Gráfico 3: anillo de materiales */
export function Grafico3() {
  const { vista, anio, reducido, datos } = useEstado()
  const [hover, setHover] = useState(null)

  const { filas, total } = useMemo(() => {
    const suma = { org: 0, pla: 0, car: 0, vid: 0, otr: 0 }
    for (const f of vista.c) {
      if (f.a !== anio) continue
      for (const m of MATERIALES) suma[m.id] += f[m.id]
    }
    const total = Object.values(suma).reduce((a, b) => a + b, 0)
    return { filas: MATERIALES.map((m) => ({ ...m, t: suma[m.id] })), total }
  }, [vista.c, anio])

  if (!total) {
    const primero = datos.aniosComp[0]
    return (
      <Tarjeta n={3} titulo="Materiales de la basura de las casas" lectura="Sin datos de composición para este año." ancho="medio">
        <Vacio>
          {anio < primero
            ? `La composición de la basura está disponible desde ${primero}. Elige ${primero} o un año posterior.`
            : 'No hay datos para esta combinación de filtros.'}
        </Vacio>
      </Tarjeta>
    )
  }

  const u = unidad(total)
  const datosAnillo = filas.map((f) => ({ nombre: f.nombre, id: f.id, color: f.color, valor: f.t, parte: (f.t / total) * 100, texto: cantidad(f.t, u) }))
  const clasificable = ((filas[0].t + filas[1].t + filas[2].t + filas[3].t) / total) * 100
  const lectura =
    `Lo orgánico es ${pct(datosAnillo[0].parte)} y el plástico ${pct(datosAnillo[1].parte)}. ` +
    `Sumando cartón y vidrio, ${pct(clasificable, 0)} de lo que se bota en casa se puede clasificar.`

  return (
    <Tarjeta
      n={3}
      titulo="Materiales de la basura de las casas"
      lectura={lectura}
      tabla={{
        columnas: ['Material', u.eje, 'Parte del total'],
        filas: datosAnillo.map((d) => [d.nombre, fmt(d.valor / u.div, u.dec + 1), pct(d.parte)]),
      }}
    >
      <div className="reparto">
        <Anillo
          datos={datosAnillo} colorDe={(d) => d.color} hover={hover} onHover={setHover} reducido={reducido}
          centro={pct(clasificable, 0)} subcentro="clasificable"
          opacidad={(d, i, h) => (h === null || h === i ? 1 : 0.35)}
        />
        <ul className="reparto__lista">
          {datosAnillo.map((d, i) => (
            <li
              key={d.id} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
              className={hover === i ? 'is-activo' : undefined}
            >
              <span className="leyenda__punto" style={{ background: d.color }} aria-hidden="true" />
              <span className="reparto__nombre">{d.nombre}</span>
              <strong>{pct(d.parte)}</strong>
              <span className="reparto__cant">{fmt(d.valor / u.div, u.dec)}</span>
            </li>
          ))}
          <li className="reparto__unidad">Cantidades en {u.largo}</li>
        </ul>
      </div>
    </Tarjeta>
  )
}

/* Gráfico 4: anillo por región natural */
export function Grafico4() {
  const { vista, anio, region, setRegion, reducido } = useEstado()
  const [hover, setHover] = useState(null)

  const { filas, total } = useMemo(() => {
    const suma = { Costa: 0, Sierra: 0, Selva: 0 }
    for (const f of vista.gSinRegion) if (f.a === anio) suma[f.reg] += f.t
    const total = suma.Costa + suma.Sierra + suma.Selva
    return { filas: REGIONES.map((r) => ({ ...r, t: suma[r.id] })), total }
  }, [vista.gSinRegion, anio])

  if (!total)
    return (
      <Tarjeta n={4} titulo="¿Qué región genera más?" lectura="Sin datos." ancho="medio">
        <Vacio>No hay datos para esta combinación de filtros.</Vacio>
      </Tarjeta>
    )

  const u = unidad(total)
  const datosAnillo = filas
    .filter((f) => f.t > 0)
    .map((f) => ({ nombre: f.id, color: f.color, valor: f.t, parte: (f.t / total) * 100, texto: cantidad(f.t, u) }))
    .sort((a, b) => b.valor - a.valor)
  const lider = datosAnillo[0]
  const lectura =
    `${lider.nombre === 'Costa' ? 'La costa' : lider.nombre === 'Sierra' ? 'La sierra' : 'La selva'} concentra ${pct(lider.parte, 0)} de la basura en ${anio}. ` +
    `De cada 10 toneladas, unas ${fmt(Math.round(lider.parte / 10))} salen de ahí.`

  return (
    <Tarjeta
      n={4}
      titulo={`${lider.nombre === 'Costa' ? 'La costa' : lider.nombre === 'Sierra' ? 'La sierra' : 'La selva'} concentra ${pct(lider.parte, 0)} de la basura`}
      lectura={lectura}
      ayuda="Haz clic en un sector para filtrar todo el tablero por esa región."
      tabla={{
        columnas: ['Región', u.eje, 'Parte del total'],
        filas: datosAnillo.map((d) => [d.nombre, fmt(d.valor / u.div, u.dec + 1), pct(d.parte)]),
      }}
    >
      <div className="reparto">
        <Anillo
          datos={datosAnillo} colorDe={(d) => d.color} hover={hover} onHover={setHover} reducido={reducido}
          centro={fmt(total / u.div, u.dec)} subcentro={u.largo}
          onClick={(d) => setRegion(region === d.nombre ? null : d.nombre)}
          opacidad={(d, i, h) => (region && region !== d.nombre ? 0.25 : h === null || h === i ? 1 : 0.6)}
        />
        <ul className="reparto__lista">
          {datosAnillo.map((d, i) => (
            <li
              key={d.nombre} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
              className={region === d.nombre || hover === i ? 'is-activo' : undefined}
            >
              <span className="leyenda__punto" style={{ background: d.color }} aria-hidden="true" />
              <button type="button" className="reparto__boton" aria-pressed={region === d.nombre} onClick={() => setRegion(region === d.nombre ? null : d.nombre)}>
                {d.nombre}
              </button>
              <strong>{pct(d.parte)}</strong>
              <span className="reparto__cant">{fmt(d.valor / u.div, u.dec)}</span>
            </li>
          ))}
          <li className="reparto__unidad">Cantidades en {u.largo}</li>
        </ul>
      </div>
    </Tarjeta>
  )
}
