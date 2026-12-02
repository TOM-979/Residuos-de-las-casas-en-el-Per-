import { INTEGRANTES } from '../data.js'

export default function Pie() {
  return (
    <footer className="pie">
      <div className="pie__interior">
        <div>
          <p className="pie__titulo">Trabajo final</p>
          <p>Taller de Desarrollo de Aplicaciones con Machine Learning</p>
          <p>SENATI, Escuela de Tecnologías de la Información, sección IA 502</p>
        </div>
        <div>
          <p className="pie__titulo">Integrantes</p>
          <ul>
            {INTEGRANTES.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
