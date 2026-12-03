import { PROBLEMA } from '../data.js'

export default function Problema() {
  return (
    <section className="problema" id="problema" aria-labelledby="problema-t" style={{ '--acento': 'var(--negro)' }}>
      <div className="problema__interior">
        <div className="encabezado">
          <h2 id="problema-t">El problema</h2>
          <p>
            Los residuos de las casas aumentan y separarlos es el paso previo para compostar o reciclar. Este
            tablero reúne los datos que justifican un clasificador de residuos para una ciudad inteligente.
          </p>
        </div>
        <ul className="problema__lista">
          {PROBLEMA.map((p) => (
            <li key={p.titulo}>
              <h3>{p.titulo}</h3>
              <p>{p.texto}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
