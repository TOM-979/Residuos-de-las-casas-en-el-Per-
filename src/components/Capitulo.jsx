import { Grafico1, Grafico2, Grafico7 } from '../graficos/Tiempo.jsx'
import { Grafico3, Grafico4 } from '../graficos/Reparto.jsx'
import { Grafico5, Grafico6 } from '../graficos/Ranking.jsx'
import { Grafico8, Grafico9, Grafico10 } from '../graficos/Habitante.jsx'

const GRAFICOS = {
  1: Grafico1, 2: Grafico2, 3: Grafico3, 4: Grafico4, 5: Grafico5,
  6: Grafico6, 7: Grafico7, 8: Grafico8, 9: Grafico9, 10: Grafico10,
}

export default function Capitulo({ capitulo }) {
  return (
    <section
      className="capitulo" id={capitulo.id} aria-labelledby={`${capitulo.id}-t`}
      style={{ '--acento': `var(--${capitulo.acento})` }}
    >
      <div className="capitulo__interior">
        <div className="encabezado">
          <h2 id={`${capitulo.id}-t`}>{capitulo.pregunta}</h2>
          <p>{capitulo.intro}</p>
        </div>
        <div className="capitulo__graficos">
          {capitulo.graficos.map((n) => {
            const Grafico = GRAFICOS[n]
            return <Grafico key={n} />
          })}
        </div>
      </div>
    </section>
  )
}
