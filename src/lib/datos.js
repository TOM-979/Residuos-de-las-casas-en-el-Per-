// Pide los datos a la API (Express, /api/datos). Si la API no responde, usa la copia estática /datos.json.
async function leerCrudo() {
  try {
    const res = await fetch('/api/datos', { headers: { Accept: 'application/json' } })
    const tipo = res.headers.get('content-type') || ''
    if (res.ok && tipo.includes('application/json')) return await res.json()
  } catch {
    // Sin API (por ejemplo, "npm run dev" sin el servidor local): se pasa al respaldo.
  }
  const res = await fetch(`${import.meta.env.BASE_URL}datos.json`)
  if (!res.ok) throw new Error(`No se pudo leer datos.json (${res.status})`)
  return res.json()
}

// Carga los datos (generados con tools/preparar_datos.py) y arma las filas para filtrar.
export async function cargarDatos() {
  const crudo = await leerCrudo()

  const dist = crudo.dist.map(([u, nombre, prov, dep, reg]) => ({ u, nombre, prov, dep, reg }))

  const gen = []
  const g = crudo.gen
  for (let k = 0; k < g.i.length; k++) {
    const d = dist[g.i[k]]
    gen.push({ i: g.i[k], a: g.a[k], t: g.t[k], p: g.p[k], g: g.g[k], dep: d.dep, reg: d.reg })
  }

  const comp = []
  const c = crudo.comp
  for (let k = 0; k < c.i.length; k++) {
    const d = dist[c.i[k]]
    comp.push({
      i: c.i[k], a: c.a[k], org: c.org[k], pla: c.pla[k], car: c.car[k], vid: c.vid[k], otr: c.otr[k],
      dep: d.dep, reg: d.reg,
    })
  }

  const anios = [...new Set(gen.map((f) => f.a))].sort((a, b) => a - b)
  const aniosComp = [...new Set(comp.map((f) => f.a))].sort((a, b) => a - b)

  const depsPorRegion = { todas: [...new Set(dist.map((d) => d.dep))].sort((a, b) => a.localeCompare(b, 'es')) }
  for (const r of ['Costa', 'Sierra', 'Selva']) {
    depsPorRegion[r] = [...new Set(dist.filter((d) => d.reg === r).map((d) => d.dep))].sort((a, b) =>
      a.localeCompare(b, 'es')
    )
  }

  return { dist, gen, comp, anios, aniosComp, depsPorRegion }
}

export const filtrar = (filas, { region, dep }) =>
  filas.filter((f) => (!region || f.reg === region) && (!dep || f.dep === dep))

export function sumarPor(filas, clave, campo) {
  const m = new Map()
  for (const f of filas) m.set(f[clave], (m.get(f[clave]) || 0) + f[campo])
  return m
}

export function describirFiltro({ anio, region, dep }) {
  const lugar = dep ? dep : region ? `región ${region.toLowerCase()}` : 'todo el país'
  return `${anio}, ${lugar}`
}
