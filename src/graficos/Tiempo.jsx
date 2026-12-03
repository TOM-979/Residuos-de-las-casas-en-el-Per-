import { useMemo, useState } from 'react'
import {
  Bar, BarChart, CartesianGrid, Cell, LabelList, Line, LineChart, ReferenceLine,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { useEstado } from '../estado.js'
import { sumarPor } from '../lib/datos.js'
import { MATERIALES, PALETA, REGIONES, cantidad, fmt, pct, signo, unidad } from '../lib/formato.js'
import { CURSOR_BARRA, EJE, LINEA_EJE, REJILLA, Tarjeta, Tip, Vacio, escala } from './comun.jsx'

/* Gráfico 1: líneas, total por año */
export function Grafico1() {
  const { vista, datos, anio, reducido } = useEstado()

  const serie = useMemo(() => {
    const m = sumarPor(vista.g, 'a', 't')
    return datos.anios.map((a) => ({ anio: a, t: m.get(a) || 0 }))
  }, [vista.g, datos.anios])

  const max = Math.max(...serie.map((s) => s.t))
  if (!max) return <Tarjeta n={1} titulo="La basura de las casas por año" lectura="Sin datos."><Vacio>No hay datos para esta combinación de filtros.</Vacio></Tarjeta>

  const u = unidad(max)
  const datosGrafico = serie.map((s, i) => ({
    ...s, v: s.t / u.div, cambio: i > 0 && serie[i - 1].t ? (s.t / serie[i - 1].t - 1) * 100 : null,
  }))
  const primero = serie[0]
  const ultimo = serie[serie.length - 1]
  const dif = primero.t ? (ultimo.t / primero.t - 1) * 100 : 0
  const actual = datosGrafico.find((d) => d.anio === anio)
  const eje = escala(max / u.div)

  const lectura =
    `En ${primero.anio} se generaron ${cantidad(primero.t, u)} y en ${ultimo.anio} fueron ${cantidad(ultimo.t, u)}, ` +
    `${dif >= 0 ? 'un aumento' : 'una baja'} de ${pct(Math.abs(dif))}.` +
    (actual && actual.cambio !== null
      ? ` En ${anio} la cifra ${actual.cambio >= 0 ? 'subió' : 'bajó'} ${pct(Math.abs(actual.cambio))} frente al año anterior.`
      : '')

  return (
    <Tarjeta
      n={1}
      titulo={`La basura de las casas ${dif >= 0 ? 'subió' : 'bajó'} ${pct(Math.abs(dif), 0)} en diez años`}
      sub="Todos los años, con los filtros de región y departamento"
      ancho="completo"
      lectura={lectura}
      tabla={{
        columnas: ['Año', u.eje, 'Cambio frente al año anterior'],
        filas: datosGrafico.map((d) => [d.anio, fmt(d.v, u.dec + 1), d.cambio === null ? 'sin dato' : signo(d.cambio)]),
      }}
    >
      <ResponsiveContainer width="100%" height={340}>
        <LineChart data={datosGrafico} margin={{ top: 24, right: 28, left: 4, bottom: 4 }}>
          <CartesianGrid vertical={false} stroke={REJILLA} />
          <XAxis dataKey="anio" tick={EJE} tickLine={false} axisLine={LINEA_EJE} />
          <YAxis
            tick={EJE} tickLine={false} axisLine={false} width={44} domain={eje.domain} ticks={eje.ticks}
            tickFormatter={(v) => fmt(v, u.dec === 2 ? 0 : u.dec)}
            label={{ value: u.eje, angle: -90, position: 'insideLeft', style: { ...EJE, textAnchor: 'middle' }, offset: 6 }}
          />
          <Tooltip
            cursor={{ stroke: PALETA.textoSuave, strokeDasharray: '4 4' }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const d = payload[0].payload
              return (
                <Tip
                  titulo={String(d.anio)}
                  filas={[{ etiqueta: 'Generación', valor: cantidad(d.t, u), color: PALETA.rojo }]}
                  pie={d.cambio === null ? 'Primer año de la serie' : `${signo(d.cambio)} frente a ${d.anio - 1}`}
                />
              )
            }}
          />
          <ReferenceLine x={anio} stroke={PALETA.textoSuave} strokeDasharray="4 4" />
          <Line
            dataKey="v" type="linear" stroke={PALETA.rojo} strokeWidth={3} isAnimationActive={!reducido}
            animationDuration={700}
            dot={(p) => (
              <circle
                key={p.index} cx={p.cx} cy={p.cy} r={p.payload.anio === anio ? 7 : 4}
                fill={p.payload.anio === anio ? PALETA.negro : PALETA.rojo} stroke={PALETA.superficie} strokeWidth={2}
              />
            )}
            activeDot={{ r: 7, fill: PALETA.rojo, stroke: PALETA.superficie, strokeWidth: 2 }}
          >
            <LabelList
              dataKey="v" position="top" offset={10} style={{ ...EJE, fontWeight: 600 }}
              formatter={(v) => fmt(v, u.dec)}
            />
          </Line>
        </LineChart>
      </ResponsiveContainer>
    </Tarjeta>
  )
}

/* Gráfico 2: líneas por región natural */
export function Grafico2() {
  const { vista, datos, anio, region, setRegion, reducido } = useEstado()

  const { filas, u } = useMemo(() => {
    const porRegion = {}
    for (const r of REGIONES) porRegion[r.id] = sumarPor(vista.gSinRegion.filter((f) => f.reg === r.id), 'a', 't')
    const todas = datos.anios.map((a) => ({
      anio: a, ...Object.fromEntries(REGIONES.map((r) => [r.id, porRegion[r.id].get(a) || 0])),
    }))
    const max = Math.max(...todas.flatMap((f) => REGIONES.map((r) => f[r.id])))
    return { filas: todas, u: unidad(max) }
  }, [vista.gSinRegion, datos.anios])

  const hayDatos = filas.some((f) => REGIONES.some((r) => f[r.id] > 0))
  if (!hayDatos) return <Tarjeta n={2} titulo="Toneladas por año y región" lectura="Sin datos."><Vacio>No hay datos para este departamento.</Vacio></Tarjeta>

  const primero = filas[0]
  const ultimo = filas[filas.length - 1]
  const mayor = REGIONES.map((r) => ({ id: r.id, suma: ultimo[r.id] - primero[r.id] })).sort((a, b) => b.suma - a.suma)[0]
  const lectura =
    `${mayor.id} es la región que más toneladas sumó entre ${primero.anio} y ${ultimo.anio}: pasó de ${cantidad(primero[mayor.id], u)} a ${cantidad(ultimo[mayor.id], u)}.` +
    (mayor.id === 'Costa' ? ' Lima está incluida en la costa, por eso la diferencia es tan grande.' : '')

  const opacidad = (id) => (region && region !== id ? 0.2 : 1)
  const eje2 = escala(Math.max(...filas.flatMap((f) => REGIONES.map((r) => f[r.id]))) / u.div)

  return (
    <Tarjeta
      n={2}
      titulo={`${mayor.id} es la región que más toneladas sumó`}
      sub="Todos los años, por región natural"
      ancho="completo"
      lectura={lectura}
      ayuda="Elige una región en la leyenda para resaltarla y filtrar el resto del tablero."
      tabla={{
        columnas: ['Año', ...REGIONES.map((r) => `${r.id} (${u.eje.toLowerCase()})`)],
        filas: filas.map((f) => [f.anio, ...REGIONES.map((r) => fmt(f[r.id] / u.div, u.dec + 1))]),
      }}
      controles={
        <div className="leyenda" role="group" aria-label="Región natural">
          {REGIONES.map((r) => (
            <button
              key={r.id} type="button" className="leyenda__item" aria-pressed={region === r.id}
              onClick={() => setRegion(region === r.id ? null : r.id)}
            >
              <span className="leyenda__punto" style={{ background: r.color }} aria-hidden="true" />
              {r.id}
            </button>
          ))}
        </div>
      }
    >
      <ResponsiveContainer width="100%" height={340}>
        <LineChart data={filas.map((f) => ({ ...f, ...Object.fromEntries(REGIONES.map((r) => [r.id, f[r.id] / u.div])) }))} margin={{ top: 16, right: 24, left: 4, bottom: 4 }}>
          <CartesianGrid vertical={false} stroke={REJILLA} />
          <XAxis dataKey="anio" tick={EJE} tickLine={false} axisLine={LINEA_EJE} />
          <YAxis
            tick={EJE} tickLine={false} axisLine={false} width={44} domain={eje2.domain} ticks={eje2.ticks}
            tickFormatter={(v) => fmt(v, u.dec === 2 ? 0 : u.dec)}
            label={{ value: u.eje, angle: -90, position: 'insideLeft', style: { ...EJE, textAnchor: 'middle' }, offset: 6 }}
          />
          <Tooltip
            cursor={{ stroke: PALETA.textoSuave, strokeDasharray: '4 4' }}
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null
              return (
                <Tip
                  titulo={String(label)}
                  filas={REGIONES.map((r) => ({
                    etiqueta: r.id, color: r.color,
                    valor: cantidad(payload[0].payload[r.id] * u.div, u),
                  }))}
                />
              )
            }}
          />
          <ReferenceLine x={anio} stroke={PALETA.textoSuave} strokeDasharray="4 4" />
          {REGIONES.map((r) => (
            <Line
              key={r.id} dataKey={r.id} stroke={r.color} strokeWidth={3} type="linear"
              strokeOpacity={opacidad(r.id)} isAnimationActive={!reducido} animationDuration={700}
              dot={{ r: 3.5, fill: r.color, stroke: PALETA.superficie, strokeWidth: 1.5, fillOpacity: opacidad(r.id) }}
              activeDot={{ r: 6, stroke: PALETA.superficie, strokeWidth: 2 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </Tarjeta>
  )
}

/* Gráfico 7: barras verticales, un material por año */
export function Grafico7() {
  const { vista, datos, anio, reducido } = useEstado()
  const [matId, setMatId] = useState('org')
  const mat = MATERIALES.find((m) => m.id === matId)

  const { filas, totales } = useMemo(() => {
    const porAnio = new Map()
    const total = new Map()
    for (const f of vista.c) {
      porAnio.set(f.a, (porAnio.get(f.a) || 0) + f[matId])
      total.set(f.a, (total.get(f.a) || 0) + f.org + f.pla + f.car + f.vid + f.otr)
    }
    return {
      filas: datos.aniosComp.map((a) => ({ anio: a, t: porAnio.get(a) || 0 })),
      totales: total,
    }
  }, [vista.c, datos.aniosComp, matId])

  const max = Math.max(...filas.map((f) => f.t))
  const selector = (
    <div className="pestanas" role="group" aria-label="Material">
      {MATERIALES.map((m) => (
        <button key={m.id} type="button" className="pestana" aria-pressed={m.id === matId} onClick={() => setMatId(m.id)}>
          <span className="leyenda__punto" style={{ background: m.color }} aria-hidden="true" />
          {m.nombre}
        </button>
      ))}
    </div>
  )

  if (!max)
    return (
      <Tarjeta n={7} titulo="Un material a lo largo de los años" lectura="Sin datos." controles={selector} ancho="medio">
        <Vacio>No hay datos de composición para esta combinación de filtros.</Vacio>
      </Tarjeta>
    )

  const u = unidad(max)
  const eje7 = escala(max / u.div)
  const primero = filas[0]
  const ultimo = filas[filas.length - 1]
  const dif = primero.t ? (ultimo.t / primero.t - 1) * 100 : 0
  const lectura =
    `${mat.nombre} pasó de ${cantidad(primero.t, u)} en ${primero.anio} a ${cantidad(ultimo.t, u)} en ${ultimo.anio}, ${dif >= 0 ? 'un aumento' : 'una baja'} de ${pct(Math.abs(dif), 0)}.` +
    (matId === 'org' ? ' Si se separa en el origen, sirve para hacer compost (abono).' : '') +
    (matId !== 'org' && matId !== 'otr' && (primero.anio <= 2020) ? ' Los datos de 2019 y 2020 no son comparables con los siguientes.' : '')

  return (
    <Tarjeta
      n={7}
      titulo={`${mat.nombre}: ${dif >= 0 ? 'subió' : 'bajó'} ${pct(Math.abs(dif), 0)} desde ${primero.anio}`}
      sub="De 2019 a 2024, con los filtros de región y departamento"
      lectura={lectura}
      controles={selector}
      tabla={{
        columnas: ['Año', u.eje, 'Parte del total de residuos'],
        filas: filas.map((f) => [f.anio, fmt(f.t / u.div, u.dec + 1), totales.get(f.anio) ? pct((f.t / totales.get(f.anio)) * 100) : 'sin dato']),
      }}
    >
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={filas.map((f) => ({ ...f, v: f.t / u.div, parte: totales.get(f.anio) ? (f.t / totales.get(f.anio)) * 100 : 0 }))} margin={{ top: 24, right: 12, left: 4, bottom: 4 }}>
          <CartesianGrid vertical={false} stroke={REJILLA} />
          <XAxis dataKey="anio" tick={EJE} tickLine={false} axisLine={LINEA_EJE} />
          <YAxis
            tick={EJE} tickLine={false} axisLine={false} width={44} domain={eje7.domain} ticks={eje7.ticks}
            tickFormatter={(v) => fmt(v, u.dec === 2 ? 0 : u.dec)}
          />
          <Tooltip
            cursor={CURSOR_BARRA}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const d = payload[0].payload
              return (
                <Tip
                  titulo={`${mat.nombre}, ${d.anio}`}
                  filas={[{ etiqueta: 'Cantidad', valor: cantidad(d.t, u), color: mat.color }, { etiqueta: 'Parte del total', valor: pct(d.parte) }]}
                />
              )
            }}
          />
          <Bar dataKey="v" radius={[6, 6, 0, 0]} isAnimationActive={!reducido} animationDuration={500}>
            {filas.map((f) => (
              <Cell key={f.anio} fill={mat.color} fillOpacity={f.anio === anio ? 1 : 0.55} />
            ))}
            <LabelList dataKey="v" position="top" style={{ ...EJE, fontWeight: 600 }} formatter={(v) => fmt(v, u.dec)} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Tarjeta>
  )
}
