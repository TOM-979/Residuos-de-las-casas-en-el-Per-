import { COLAB_URL, FUENTES, INTEGRANTES, MARCA, REPO_URL } from '../data.js'
import { Logo } from './Barra.jsx'
import { IconoGithub } from './Iconos.jsx'

export default function Pie() {
  return (
    <footer className="pie">
      <div className="pie__interior">
        <div className="pie__bloque pie__bloque--marca">
          <p className="pie__marca">
            <Logo className="pie__logo" />
            {MARCA.corto}
          </p>
          <p>
            {MARCA.nombre} · {MARCA.periodo}
          </p>
          <p className="pie__curso">
            Trabajo final del Taller de Desarrollo de Aplicaciones con Machine Learning. SENATI, Escuela de
            Tecnologías de la Información, sección IA 502.
          </p>
        </div>

        <div className="pie__bloque">
          <p className="pie__titulo">Integrantes</p>
          <ul>
            {INTEGRANTES.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>

        <div className="pie__bloque">
          <p className="pie__titulo">Enlaces</p>
          <ul className="pie__enlaces">
            <li>
              <a href={REPO_URL} target="_blank" rel="noreferrer">
                <IconoGithub tamano={16} />
                Ver el repositorio
              </a>
            </li>
            <li>
              <a href={COLAB_URL} target="_blank" rel="noreferrer">
                Notebook de Colab
              </a>
            </li>
            {FUENTES.map((f) => (
              <li key={f.url}>
                <a href={f.url} target="_blank" rel="noreferrer">
                  MINAM: {f.nombre}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
