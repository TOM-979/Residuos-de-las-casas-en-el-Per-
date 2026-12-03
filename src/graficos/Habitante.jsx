import { useMemo } from 'react'
import {
  Bar, BarChart, CartesianGrid, Cell, LabelList, ReferenceLine, ResponsiveContainer, Scatter, ScatterChart,
  Tooltip, XAxis, YAxis, ZAxis,
} from 'recharts'
import { useEstado } from '../estado.js'
import { COLOR_REGION, PALETA, REGIONES, cantidad, fmt, pct, unidad } from '../lib/formato.js'
import { CURSOR_BARRA, EJE, EJE_FUERTE, LINEA_EJE, REJILLA, Tarjeta, Tip, Vacio, escala } from './comun.jsx'

const kgDia = (t, p) => (p ? (t * 1000) / (p * 365) : 0)
const articulo = (r) => (r === 'Costa' ? 'la costa' : r === 'Sierra' ? 'la sierra' : 'la selva')

/* Gráfico 8: barras verticales, kilogramos por habitante al día */
export function Grafico8() {
  const { vista, anio, region, setRegion, reducido } = useEstado()

  const { filas, promedio } = useMemo(() => {
    const s = { Costa: [0, 0], Sierra: [0, 0], Selva: [0, 0] }
    let tt = 0
    let pp = 0
    for (const f of vista.gSinRegion) {
      if (f.a !== anio) continue
      s[f.reg][0] += f.t
      s[f.reg][1] += f.p
      tt += f.t
      pp += f.p
    }
    return {
      filas: REGIONES.filter((r) => s[r.id][1] > 0).map((r) => ({ nombre: r.id, color: r.color, v: kgDia(...s[r.id]), t: s[r.id][0], p: s[r.id][1] })),
      promedio: kgDia(tt, pp),
    }
  }, [vista.gSinRegion, anio])

  if (!filas.length)
    return (
      <Tarjeta n={8} titulo="Basura por habitante al día" lectura="Sin datos." ancho="medio">
        <Vacio>No hay datos para esta combinación de filtros.</Vacio>
      </Tarjeta>
    )

  const ordenadas = [...filas].sort((a, b) => b.v - a.v)
  const eje8 = escala(Math.max(...filas.map((f) => f.v), promedio), 4)
  const lectura =
    `En ${anio}, cada habitante de ${articulo(ordenadas[0].nombre)} bota ${fmt(ordenadas[0].v, 2)} kilogramos al día` +
    (ordenadas.length > 1 ? ` y en ${articulo(ordenadas[ordenadas.length - 1].nombre)} ${fmt(ordenadas[ordenadas.length - 1].v, 2)}.` : '.') +
    ' Se calcula dividiendo las toneladas entre la población urbana.' +
    (ordenadas.length > 1 ? ` El promedio es ${fmt(promedio, 2)} kilogramos.` : '')

  return (
    <Tarjeta
      n={8}
      titulo="Basura por habitante al día"
      lectura={lectura}
      ayuda={`La línea punteada marca el promedio (${fmt(promedio, 2)} kg). Haz clic en una barra para filtrar por región.`}
      tabla={{
        columnas: ['Región', 'Kilogramos por habitante al día', 'Población urbana'],
        filas: filas.map((f) => [f.nombre, fmt(f.v, 2), fmt(f.p)]),
      }}
    >
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={filas} margin={{ top: 28, right: 12, left: 4, bottom: 4 }} barCategoryGap="28%">
          <CartesianGrid vertical={false} stroke={REJILLA} />
          <XAxis dataKey="nombre" tick={EJE_FUERTE} tickLine={false} axisLine={LINEA_EJE} />
          <YAxis
            tick={EJE} tickLine={false} axisLine={false} width={48} domain={eje8.domain} ticks={eje8.ticks}
            tickFormatter={(v) => fmt(v, 2)}
            label={{ value: 'Kilogramos', angle: -90, position: 'insideLeft', style: { ...EJE, textAnchor: 'middle' }, offset: 6 }}
          />
          <Tooltip
            cursor={CURSOR_BARRA}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const d = payload[0].payload
              return (
                <Tip
                  titulo={d.nombre}
                  filas={[
                    { etiqueta: 'Por habitante al día', valor: `${fmt(d.v, 2)} kg`, color: d.color },
                    { etiqueta: 'Generación', valor: cantidad(d.t, unidad(d.t)) },
                    { etiqueta: 'Población urbana', valor: fmt(d.p) },
                  ]}
                  pie="Clic para filtrar por esta región"
                />
              )
            }}
          />
          <ReferenceLine y={promedio} stroke={PALETA.texto} strokeDasharray="5 4" />
          <Bar
            dataKey="v" radius={[6, 6, 0, 0]} isAnimationActive={!reducido} animationDuration={500}
            onClick={(_, i) => setRegion(region === filas[i].nombre ? null : filas[i].nombre)}
          >
            {filas.map((f) => (
              <Cell key={f.nombre} cursor="pointer" fill={f.color} fillOpacity={region && region !== f.nombre ? 0.25 : 1} />
            ))}
            <LabelList dataKey="v" position="top" style={{ ...EJE, fontWeight: 600 }} formatter={(v) => fmt(v, 2)} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Tarjeta>
  )
}

const potencias = (min, max) => {
  const out = []
  for (let e = Math.ceil(Math.log10(min) - 1e-9); e <= Math.floor(Math.log10(max) + 1e-9); e++) out.push(10 ** e)
  return out
}
const corto = (v) => (v >= 1e6 ? `${fmt(v / 1e6)} ${v === 1e6 ? 'millón' : 'millones'}` : v >= 1e3 ? `${fmt(v / 1e3)} mil` : fmt(v))
const cortoT = (v) => (v >= 1e6 ? `${fmt(v / 1e6)} mill.` : v >= 1e3 ? `${fmt(v / 1e3)} mil` : fmt(v))

function correlacion(x, y) {
  const n = x.length
  if (n < 3) return null
  const mx = x.reduce((a, b) => a + b, 0) / n
  const my = y.reduce((a, b) => a + b, 0) / n
  let sxy = 0
  let sxx = 0
  let syy = 0
  for (let i = 0; i < n; i++) {
    sxy += (x[i] - mx) * (y[i] - my)
    sxx += (x[i] - mx) ** 2
    syy += (y[i] - my) ** 2
  }
  return sxx && syy ? sxy / Math.sqrt(sxx * syy) : null
}

/* Gráfico 9: dispersión de población y toneladas */
export function Grafico9() {
  const { vista, anio, datos, reducido } = useEstado()

  const { puntos, r, rangoX, rangoY } = useMemo(() => {
    const puntos = vista.g
      .filter((f) => f.a === anio && f.p > 0 && f.t > 0)
      .map((f) => {
        const d = datos.dist[f.i]
        return { x: f.p, y: f.t, nombre: d.nombre, prov: d.prov, dep: d.dep, reg: d.reg, kg: f.g }
      })
    const xs = puntos.map((p) => p.x)
    const ys = puntos.map((p) => p.y)
    const lim = (a) => (a.length ? [Math.min(...a) / 1.6, Math.max(...a) * 1.6] : [1, 10])
    return { puntos, r: correlacion(xs, ys), rangoX: lim(xs), rangoY: lim(ys) }
  }, [vista.g, anio, datos.dist])

  if (puntos.length < 3)
    return (
      <Tarjeta n={9} titulo="¿Más población significa más basura?" lectura="Sin datos suficientes." ancho="completo">
        <Vacio>Hay muy pocos distritos con esta combinación de filtros para dibujar la nube de puntos.</Vacio>
      </Tarjeta>
    )

  const porRegion = REGIONES.map((reg) => ({ ...reg, datos: puntos.filter((p) => p.reg === reg.id) })).filter((g) => g.datos.length)
  // Se dibujan primero los grupos con más puntos para que los pequeños no queden tapados.
  const orden = [...porRegion].sort((a, b) => b.datos.length - a.datos.length)
  const lectura =
    `La nube de puntos sube de izquierda a derecha y la correlación es ${fmt(r ?? 0, 2)}. ` +
    'Era de esperar: el Ministerio calcula las toneladas con la población urbana y lo que bota cada habitante. ' +
    'Los ejes usan escala logarítmica (cada marca vale diez veces la anterior) para ver a la vez distritos pequeños y grandes.'

  const mayores = [...puntos].sort((a, b) => b.y - a.y).slice(0, 10)

  return (
    <Tarjeta
      n={9}
      titulo="A más población, más basura"
      lectura={lectura}
      ancho="completo"
      ayuda={`Cada punto es un distrito (${fmt(puntos.length)} en total). Pasa el cursor para ver su nombre.`}
      tabla={{
        columnas: ['Distrito', 'Departamento', 'Población urbana', 'Toneladas al año'],
        filas: mayores.map((p) => [p.nombre, p.dep, fmt(p.x), fmt(p.y)]),
      }}
      controles={
        <div className="leyenda" aria-label="Regiones del gráfico">
          {porRegion.map((g) => (
            <span key={g.id} className="leyenda__item leyenda__item--fijo">
              <span className="leyenda__punto" style={{ background: g.color }} aria-hidden="true" />
              {g.id} ({fmt(g.datos.length)})
            </span>
          ))}
        </div>
      }
    >
      <ResponsiveContainer width="100%" height={400}>
        <ScatterChart margin={{ top: 12, right: 24, left: 8, bottom: 28 }}>
          <CartesianGrid stroke={REJILLA} />
          <XAxis
            type="number" dataKey="x" scale="log" domain={rangoX} ticks={potencias(...rangoX)} allowDataOverflow
            tick={EJE} tickLine={false} axisLine={LINEA_EJE} tickFormatter={corto}
            label={{ value: 'Población urbana del distrito (escala logarítmica)', position: 'insideBottom', offset: -16, style: { ...EJE, textAnchor: 'middle' } }}
          />
          <YAxis
            type="number" dataKey="y" scale="log" domain={rangoY} ticks={potencias(...rangoY)} allowDataOverflow
            tick={EJE} tickLine={false} axisLine={false} width={64} tickFormatter={cortoT}
            label={{ value: 'Toneladas al año', angle: -90, position: 'insideLeft', style: { ...EJE, textAnchor: 'middle' }, offset: -2 }}
          />
          <ZAxis range={[34, 34]} />
          <Tooltip
            cursor={{ strokeDasharray: '3 3', stroke: PALETA.textoSuave }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const d = payload[0].payload
              return (
                <Tip
                  titulo={`${d.nombre} (${d.prov})`}
                  filas={[
                    { etiqueta: 'Población urbana', valor: fmt(d.x), color: COLOR_REGION[d.reg] },
                    { etiqueta: 'Generación', valor: `${fmt(d.y)} t` },
                    { etiqueta: 'Por habitante al día', valor: `${fmt(d.kg, 2)} kg` },
                  ]}
                  pie={`${d.dep}, región ${d.reg.toLowerCase()}`}
                />
              )
            }}
          />
          {orden.map((g) => (
            <Scatter key={g.id} name={g.id} data={g.datos} fill={g.color} fillOpacity={0.62} isAnimationActive={false} />
          ))}
        </ScatterChart>
      </ResponsiveContainer>
    </Tarjeta>
  )
}

const CORTES = [0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8]

/* Gráfico 10: histograma de kilogramos por habitante al día */
export function Grafico10() {
  const { vista, anio, reducido } = useEstado()

  const { filas, n, mediana } = useMemo(() => {
    const valores = vista.g.filter((f) => f.a === anio && f.g > 0).map((f) => f.g).sort((a, b) => a - b)
    const bins = [
      { nombre: 'Menos de 0.20', corto: '<0.20', desde: -Infinity, hasta: 0.2, c: 0 },
      ...CORTES.slice(0, -1).map((d, i) => ({ nombre: `${fmt(d, 2)} a menos de ${fmt(CORTES[i + 1], 2)}`, corto: fmt(d, 2), desde: d, hasta: CORTES[i + 1], c: 0 })),
      { nombre: '0.80 o más', corto: '0.80+', desde: 0.8, hasta: Infinity, c: 0 },
    ]
    for (const v of valores) {
      const b = bins.find((x) => v >= x.desde - 1e-9 && v < x.hasta - 1e-9) || bins[bins.length - 1]
      b.c++
    }
    const m = valores.length ? (valores.length % 2 ? valores[(valores.length - 1) / 2] : (valores[valores.length / 2 - 1] + valores[valores.length / 2]) / 2) : null
    return { filas: bins, n: valores.length, mediana: m }
  }, [vista.g, anio])

  if (!n)
    return (
      <Tarjeta n={10} titulo="¿Cómo se reparte lo que bota cada habitante?" lectura="Sin datos." ancho="medio">
        <Vacio>No hay datos para esta combinación de filtros.</Vacio>
      </Tarjeta>
    )

  const mayor = filas.reduce((a, b) => (b.c > a.c ? b : a))
  const eje10 = escala(mayor.c)
  const dentro = filas.filter((f) => f.desde >= 0.4 - 1e-9 && f.hasta <= 0.6 + 1e-9).reduce((a, f) => a + f.c, 0)
  const nombreMediana = filas.find((f) => mediana >= f.desde - 1e-9 && mediana < f.hasta - 1e-9)?.corto
  const lectura =
    `El ${pct((dentro / n) * 100, 0)} de los distritos está entre 0.40 y menos de 0.60 kilogramos por habitante al día. ` +
    `La mediana es ${fmt(mediana, 2)}. La barra más alta, de ${mayor.nombre} kilogramos, reúne ${fmt(mayor.c)} distritos.`

  return (
    <Tarjeta
      n={10}
      titulo="La mayoría de distritos bota entre 0.40 y 0.60 kilogramos al día"
      lectura={lectura}
      ayuda={`La línea roja marca la mediana (${fmt(mediana, 2)} kg): la mitad de los distritos bota menos y la otra mitad más.`}
      tabla={{
        columnas: ['Kilogramos por habitante al día', 'Cantidad de distritos'],
        filas: filas.map((f) => [f.nombre, fmt(f.c)]),
      }}
    >
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={filas} margin={{ top: 28, right: 12, left: 4, bottom: 18 }} barCategoryGap="8%">
          <CartesianGrid vertical={false} stroke={REJILLA} />
          <XAxis
            dataKey="corto" tick={{ ...EJE, fontSize: 11 }} tickLine={false} axisLine={LINEA_EJE} interval={1}
            label={{ value: 'Kilogramos por habitante al día (desde)', position: 'insideBottom', offset: -12, style: { ...EJE, textAnchor: 'middle' } }}
          />
          <YAxis tick={EJE} tickLine={false} axisLine={false} width={44} allowDecimals={false} domain={eje10.domain} ticks={eje10.ticks}
            label={{ value: 'Distritos', angle: -90, position: 'insideLeft', style: { ...EJE, textAnchor: 'middle' }, offset: 6 }} />
          <Tooltip
            cursor={CURSOR_BARRA}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const d = payload[0].payload
              return (
                <Tip
                  titulo={`${d.nombre} kg`}
                  filas={[{ etiqueta: 'Distritos', valor: fmt(d.c), color: PALETA.negro }, { etiqueta: 'Parte del total', valor: pct((d.c / n) * 100) }]}
                />
              )
            }}
          />
          {nombreMediana && <ReferenceLine x={nombreMediana} stroke={PALETA.rojo} strokeDasharray="5 4" />}
          <Bar dataKey="c" radius={[4, 4, 0, 0]} isAnimationActive={!reducido} animationDuration={500}>
            {filas.map((f) => (
              <Cell key={f.nombre} fill={PALETA.negro} fillOpacity={f === mayor ? 1 : 0.6} />
            ))}
            <LabelList dataKey="c" position="top" style={{ ...EJE, fontSize: 11, fontWeight: 600 }} formatter={(v) => (v ? fmt(v) : '')} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Tarjeta>
  )
}
