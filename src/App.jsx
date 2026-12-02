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

const reducido =
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export default function App() {
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState(null)
  const [anio, setAnio] = useState(2024)
  const [region, setRegionBase] = useState(null)
  const [dep, setDep] = useState(null)

  useEffect(() => {
    cargarDatos().then(setDatos).catch((e) => setError(e.message))
  }, [])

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
    <>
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
          <Estado.Provider value={valor}>
            <Filtros />
            <Indicadores />
            {CAPITULOS.map((c) => (
              <Capitulo key={c.id} capitulo={c} />
            ))}
          </Estado.Provider>
        )}
        <Cierre />
      </main>
      <Pie />
    </>
  )
}
