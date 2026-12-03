import { useCallback, useEffect, useMemo, useState } from 'react'
import { CAPITULOS } from './data.js'
import { Estado } from './estado.js'
import { cargarDatos, filtrar } from './lib/datos.js'
import Barra from './components/Barra.jsx'
import Portada from './components/Portada.jsx'
import Filtros from './components/Filtros.jsx'
import Indicadores from './components/Indicadores.jsx'
import Capitulo from './components/Capitulo.jsx'
import Problema from './components/Problema.jsx'
import Cierre from './components/Cierre.jsx'
import Pie from './components/Pie.jsx'
import BotonArriba from './components/BotonArriba.jsx'
import Clasificador from './components/Clasificador.jsx'
import Dock from './components/Dock.jsx'
import NavLateral from './components/NavLateral.jsx'
import { iniciarEfectos, ocultarPrecarga } from './efectos.js'

const reducido =
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const REGIONES_VALIDAS = ['Costa', 'Sierra', 'Selva']

// Los filtros viajan en la dirección (?anio=2022&region=Costa&dep=Lima) para poder compartir una vista.
function leerUrl() {
  const p = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '')
  const a = Number(p.get('anio'))
  const r = REGIONES_VALIDAS.find((x) => x.toLowerCase() === (p.get('region') || '').toLowerCase())
  return {
    anio: Number.isInteger(a) && a >= 2014 && a <= 2024 ? a : 2024,
    region: r || null,
    dep: p.get('dep') || null,
  }
}

export default function App() {
  const [inicial] = useState(leerUrl)
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState(null)
  const [anio, setAnio] = useState(inicial.anio)
  const [region, setRegionBase] = useState(inicial.region)
  const [dep, setDep] = useState(inicial.dep)

  useEffect(() => {
    cargarDatos().then(setDatos).catch((e) => setError(e.message))
  }, [])

  // Con los datos cargados se revisa que lo que venía en la dirección exista.
  useEffect(() => {
    if (!datos) return
    if (!datos.anios.includes(anio)) setAnio(2024)
    if (dep && !datos.depsPorRegion[region || 'todas'].includes(dep)) setDep(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [datos])

  // Cada cambio de filtro actualiza la dirección sin recargar la página.
  useEffect(() => {
    const p = new URLSearchParams()
    if (anio !== 2024) p.set('anio', String(anio))
    if (region) p.set('region', region)
    if (dep) p.set('dep', dep)
    const consulta = p.toString()
    const { pathname, hash } = window.location
    window.history.replaceState(null, '', `${pathname}${consulta ? `?${consulta}` : ''}${hash}`)
  }, [anio, region, dep])

  // Cuando la página está lista: se cierra la pantalla de carga y arrancan los efectos.
  useEffect(() => {
    if (!datos && !error) return undefined
    let cancelado = false
    let limpiar = () => {}
    ocultarPrecarga().then(() => {
      if (!cancelado) limpiar = iniciarEfectos()
    })
    return () => {
      cancelado = true
      limpiar()
    }
  }, [datos, error])

  // Si el departamento elegido no pertenece a la nueva región, se quita.
  const setRegion = useCallback(
    (r) => {
      setRegionBase(r)
      setDep((actual) => (actual && r && !datos?.depsPorRegion[r].includes(actual) ? null : actual))
    },
    [datos]
  )

  const reiniciar = useCallback(() => {
    setRegionBase(null)
    setDep(null)
    setAnio(2024)
  }, [])

  // Cada gráfico usa la versión de los datos que le corresponde:
  // los de comparar regiones o departamentos ignoran su propio filtro y solo lo resaltan.
  const vista = useMemo(() => {
    if (!datos) return null
    return {
      g: filtrar(datos.gen, { region, dep }),
      c: filtrar(datos.comp, { region, dep }),
      gSinRegion: filtrar(datos.gen, { dep }),
      gSinDep: filtrar(datos.gen, { region }),
    }
  }, [datos, region, dep])

  const valor = useMemo(
    () => ({
      datos, vista, anio, region, dep, setAnio, setRegion, setDep, reiniciar, reducido,
      hayFiltros: Boolean(region || dep || anio !== 2024),
    }),
    [datos, vista, anio, region, dep, setRegion, reiniciar]
  )

  return (
    <Estado.Provider value={valor}>
      <a className="salto" href="#contenido">
        Saltar al contenido
      </a>
      <Barra />
      <main id="contenido">
        <Portada />
        <Problema />
        {error && (
          <p className="aviso" role="alert">
            No se pudieron cargar los datos. Recarga la página. Detalle: {error}
          </p>
        )}
        {!datos && !error && (
          <p className="aviso" role="status">
            Cargando los datos de 1,891 distritos…
          </p>
        )}
        {datos && (
          <>
            <Filtros />
            <Indicadores />
            {CAPITULOS.map((c) => (
              <Capitulo key={c.id} capitulo={c} />
            ))}
            <Dock />
            <NavLateral />
          </>
        )}
        <Clasificador />
        <Cierre />
      </main>
      <Pie />
      <BotonArriba />
    </Estado.Provider>
  )
}
