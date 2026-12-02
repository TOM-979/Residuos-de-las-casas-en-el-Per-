import { useEstado } from '../estado.js'
import { REGIONES } from '../lib/formato.js'

export default function Filtros() {
  const { datos, anio, region, dep, setAnio, setRegion, setDep, reiniciar, hayFiltros } = useEstado()
  const departamentos = datos.depsPorRegion[region || 'todas']

  return (
    <section className="filtros" aria-label="Filtros del tablero">
      <div className="filtros__interior">
        <div className="campo">
          <label htmlFor="f-anio">Año</label>
          <select id="f-anio" value={anio} onChange={(e) => setAnio(Number(e.target.value))}>
            {[...datos.anios].reverse().map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>

        <div className="campo">
          <span id="f-region-t" className="campo__titulo">
            Región natural
          </span>
          <div className="segmentos" role="group" aria-labelledby="f-region-t">
            <button type="button" aria-pressed={!region} onClick={() => setRegion(null)}>
              Todas
            </button>
            {REGIONES.map((r) => (
              <button key={r.id} type="button" aria-pressed={region === r.id} onClick={() => setRegion(region === r.id ? null : r.id)}>
                <span className="leyenda__punto" style={{ background: r.color }} aria-hidden="true" />
                {r.id}
              </button>
            ))}
          </div>
        </div>

        <div className="campo">
          <label htmlFor="f-dep">Departamento</label>
          <select id="f-dep" value={dep || ''} onChange={(e) => setDep(e.target.value || null)}>
            <option value="">Todos</option>
            {departamentos.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <button type="button" className="boton boton--borde filtros__quitar" onClick={reiniciar} disabled={!hayFiltros}>
          Quitar filtros
        </button>
      </div>
    </section>
  )
}
