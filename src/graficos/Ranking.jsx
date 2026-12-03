import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useEstado } from '../estado.js'
import { COLOR_REGION, cantidad, fmt, pct, unidad } from '../lib/formato.js'
import { EJE, LINEA_EJE, REJILLA, Tarjeta, Tip, Vacio, escala } from './comun.jsx'

// En los rankings se usan miles de toneladas (como en el Colab) cuando los valores son grandes.
const unidadRanking = (max) => (max >= 1e4 ? { div: 1e3, dec: 0, largo: 'miles de toneladas', eje: 'Miles de toneladas' } : unidad(max))

/* Gráfico 5: barras horizontales, 10 departamentos */
export function Grafico5() {
  const { vista, anio, dep, setDep, region, reducido } = useEstado()

  const { top, total } = useMemo(() => {
    const m = new Map()
    let total = 0
    for (const f of vista.gSinDep) {
      if (f.a !== anio) continue
      m.set(f.dep, (m.get(f.dep) || 0) + f.t)
      total += f.t
    }
    const top = [...m.entries()].map(([nombre, t]) => ({ nombre, t })).sort((a, b) => b.t - a.t).slice(0, 10)
    return { top, total }
  }, [vista.gSinDep, anio])

  if (!top.length)
    return (
      <Tarjeta n={5} titulo="Los 10 departamentos que más generan" lectura="Sin datos." ancho="medio">
        <Vacio>No hay datos para esta combinación de filtros.</Vacio>
      </Tarjeta>
    )

  const u = unidadRanking(top[0].t)
  const ut = unidad(top[0].t)
  const filas = top.map((d) => ({ ...d, v: d.t / u.div, parte: (d.t / total) * 100 }))
  const [a, b] = filas
  const eje = escala(filas[0].v)
  const lectura =
    `${a.nombre} genera ${cantidad(a.t, ut)} en ${anio}, ${pct(a.parte, 0)} del total${region ? ` de la región ${region.toLowerCase()}` : ' del país'}.` +
    (b ? ` ${b.nombre} le sigue con ${cantidad(b.t, unidad(b.t))}.` : '')

  return (
    <Tarjeta
      n={5}
      titulo={`${a.nombre} genera ${b ? fmt(a.t / b.t, 1) + ' veces más que ' + b.nombre : 'la mayor cantidad'}`}
      sub={`${anio}, ${region ? `región ${region.toLowerCase()}` : 'todo el país'}`}
      lectura={lectura}
      ayuda="Haz clic en una barra para filtrar por ese departamento."
      tabla={{
        columnas: ['Departamento', u.eje, 'Parte del total'],
        filas: filas.map((f) => [f.nombre, fmt(f.v, u.dec + 1), pct(f.parte)]),
      }}
    >
      <ResponsiveContainer width="100%" height={380}>
        <BarChart data={filas} layout="vertical" margin={{ top: 4, right: 40, left: 4, bottom: 22 }} barCategoryGap="22%">
          <CartesianGrid horizontal={false} stroke={REJILLA} />
          <XAxis
            type="number" tick={EJE} tickLine={false} axisLine={LINEA_EJE} domain={eje.domain} ticks={eje.ticks}
            tickFormatter={(v) => fmt(v, 0)}
            label={{ value: u.eje, position: 'insideBottom', offset: -14, style: { ...EJE, textAnchor: 'middle' } }}
          />
          <YAxis type="category" dataKey="nombre" tick={{ ...EJE, fill: '#0f2a33' }} tickLine={false} axisLine={false} width={104} interval={0} />
          <Tooltip
            cursor={{ fill: 'rgba(15,118,110,0.08)' }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const d = payload[0].payload
              return (
                <Tip
                  titulo={d.nombre}
                  filas={[{ etiqueta: 'Generación', valor: cantidad(d.t, u), color: '#0f766e' }, { etiqueta: 'Parte del total', valor: pct(d.parte) }]}
                  pie={d.nombre === dep ? 'Clic para quitar el filtro' : 'Clic para filtrar por este departamento'}
                />
              )
            }}
          />
          <Bar
            dataKey="v" radius={[0, 6, 6, 0]} isAnimationActive={!reducido} animationDuration={500}
            onClick={(_, i) => setDep(dep === filas[i].nombre ? null : filas[i].nombre)}
          >
            {filas.map((f, i) => (
              <Cell
                key={f.nombre} cursor="pointer" fill="#0f766e"
                fillOpacity={dep ? (dep === f.nombre ? 1 : 0.3) : i === 0 ? 1 : 0.62}
              />
            ))}
            <LabelList dataKey="v" position="right" style={{ ...EJE, fontWeight: 600 }} formatter={(v) => fmt(v, u.dec)} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Tarjeta>
  )
}

/* Gráfico 6: barras horizontales, 10 distritos */
export function Grafico6() {
  const { vista, anio, reducido, datos } = useEstado()

  const top = useMemo(() => {
    return vista.g
      .filter((f) => f.a === anio)
      .sort((a, b) => b.t - a.t)
      .slice(0, 10)
      .map((f) => {
        const d = datos.dist[f.i]
        return { nombre: d.nombre, prov: d.prov, dep: d.dep, reg: d.reg, t: f.t, p: f.p, kg: f.p ? (f.t * 1000) / (f.p * 365) : 0 }
      })
  }, [vista.g, anio, datos.dist])

  if (!top.length)
    return (
      <Tarjeta n={6} titulo="Los 10 distritos que más generan" lectura="Sin datos." ancho="completo">
        <Vacio>No hay datos para esta combinación de filtros.</Vacio>
      </Tarjeta>
    )

  const u = unidadRanking(top[0].t)
  const ut = unidad(top[0].t)
  const filas = top.map((d) => ({ ...d, v: d.t / u.div }))
  const eje = escala(filas[0].v)
  const cuenta = new Map()
  for (const f of top) cuenta.set(f.dep, (cuenta.get(f.dep) || 0) + 1)
  const [depLider, n] = [...cuenta.entries()].sort((a, b) => b[1] - a[1])[0]
  const lectura =
    `${top[0].nombre} (${top[0].dep}) genera ${cantidad(top[0].t, ut)} en ${anio}.` +
    (n > 1 ? ` De los ${top.length} distritos de la lista, ${fmt(n)} son de ${depLider}.` : '')

  return (
    <Tarjeta
      n={6}
      titulo={`Los ${top.length} distritos que más basura generan`}
      lectura={lectura}
      ancho="completo"
      tabla={{
        columnas: ['Distrito', 'Provincia', 'Departamento', u.eje, 'Población urbana', 'Kilogramos por habitante al día'],
        filas: filas.map((f) => [f.nombre, f.prov, f.dep, fmt(f.v, u.dec + 1), fmt(f.p), fmt(f.kg, 2)]),
      }}
    >
      <ResponsiveContainer width="100%" height={Math.max(260, filas.length * 38 + 64)}>
        <BarChart data={filas} layout="vertical" margin={{ top: 4, right: 48, left: 4, bottom: 22 }} barCategoryGap="24%">
          <CartesianGrid horizontal={false} stroke={REJILLA} />
          <XAxis
            type="number" tick={EJE} tickLine={false} axisLine={LINEA_EJE} domain={eje.domain} ticks={eje.ticks}
            tickFormatter={(v) => fmt(v, 0)}
            label={{ value: u.eje, position: 'insideBottom', offset: -14, style: { ...EJE, textAnchor: 'middle' } }}
          />
          <YAxis type="category" dataKey="nombre" tick={{ ...EJE, fill: '#0f2a33' }} tickLine={false} axisLine={false} width={196} interval={0} />
          <Tooltip
            cursor={{ fill: 'rgba(15,118,110,0.08)' }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const d = payload[0].payload
              return (
                <Tip
                  titulo={`${d.nombre} (${d.prov})`}
                  filas={[
                    { etiqueta: 'Generación', valor: cantidad(d.t, u), color: COLOR_REGION[d.reg] },
                    { etiqueta: 'Población urbana', valor: fmt(d.p) },
                    { etiqueta: 'Por habitante al día', valor: `${fmt(d.kg, 2)} kg` },
                  ]}
                  pie={`${d.dep}, región ${d.reg.toLowerCase()}`}
                />
              )
            }}
          />
          <Bar dataKey="v" radius={[0, 6, 6, 0]} isAnimationActive={!reducido} animationDuration={500}>
            {filas.map((f) => (
              <Cell key={f.nombre + f.prov} fill={COLOR_REGION[f.reg]} fillOpacity={0.9} />
            ))}
            <LabelList dataKey="v" position="right" style={{ ...EJE, fontWeight: 600 }} formatter={(v) => fmt(v, u.dec)} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Tarjeta>
  )
}

