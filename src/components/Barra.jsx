import { useEffect, useRef } from 'react'
import { COLAB_URL, MARCA, REPO_URL, SECCIONES } from '../data.js'
import { useSeccionActiva } from '../lib/seccionActiva.js'
import { IconoGithub } from './Iconos.jsx'

const IDS = SECCIONES.map((s) => s.id)
const MENU = SECCIONES.filter((s) => s.enMenu !== false)

export function Logo({ className = 'marca__icono' }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M6 19.5 12 13.5l4 3 7-8.5" fill="none" stroke="var(--negro)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="6" y="23" width="6" height="3" rx="1.5" fill="var(--rojo)" />
      <rect x="13" y="23" width="6" height="3" rx="1.5" fill="var(--marron)" />
      <rect x="20" y="23" width="6" height="3" rx="1.5" fill="var(--verde)" />
    </svg>
  )
}

export default function Barra() {
  const activa = useSeccionActiva(IDS)
  const nav = useRef(null)

  // En móvil el menú se desplaza de lado: se mantiene visible el enlace de la sección actual.
  useEffect(() => {
    const lista = nav.current
    const enlace = lista?.querySelector('[aria-current="true"]')
    if (!lista || !enlace || lista.scrollWidth <= lista.clientWidth) return
    const destino = enlace.offsetLeft - (lista.clientWidth - enlace.offsetWidth) / 2
    const reducido = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    lista.scrollTo({ left: Math.max(0, destino), behavior: reducido ? 'auto' : 'smooth' })
  }, [activa])

  const acentoActivo = SECCIONES.find((s) => s.id === activa)?.acento ?? 'negro'

  return (
    <header className="barra" style={{ '--acento': `var(--${acentoActivo})` }}>
      <div className="barra__progreso" aria-hidden="true" />
      <div className="barra__interior">
        <a className="marca" href="#inicio" aria-label={`${MARCA.corto}, ir al inicio`}>
          <Logo />
          <span className="marca__nombre">{MARCA.corto}</span>
        </a>

        <nav className="barra__nav" aria-label="Secciones" ref={nav}>
          {MENU.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              style={{ '--acento': `var(--${s.acento})` }}
              aria-current={activa === s.id ? 'true' : undefined}
            >
              {s.nombre}
            </a>
          ))}
        </nav>

        <div className="barra__acciones">
          <a className="boton boton--borde boton--repo" href={REPO_URL} target="_blank" rel="noreferrer" aria-label="Ver el repositorio en GitHub">
            <IconoGithub tamano={18} />
            <span className="boton__texto">Ver el repositorio</span>
          </a>
          <a className="boton boton--verde" href={COLAB_URL} target="_blank" rel="noreferrer">
            Abrir el Colab
          </a>
        </div>
      </div>
    </header>
  )
}
