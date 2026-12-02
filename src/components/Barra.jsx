import { useEffect, useState } from 'react'
import { CAPITULOS, COLAB_URL } from '../data.js'

const ENLACES = [{ id: 'problema', nombre: 'Problema' }, ...CAPITULOS]

export default function Barra() {
  const [activo, setActivo] = useState(null)

  useEffect(() => {
    const secciones = ENLACES.map((c) => document.getElementById(c.id)).filter(Boolean)
    const observador = new IntersectionObserver(
      (entradas) => {
        const visible = entradas
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible) setActivo(visible.target.id)
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: [0, 0.25, 0.5, 1] }
    )
    secciones.forEach((s) => observador.observe(s))
    return () => observador.disconnect()
  }, [])

  return (
    <header className="barra">
      <div className="barra__progreso" aria-hidden="true" />
      <div className="barra__interior">
        <a className="marca" href="#inicio" aria-label="Residuos de las casas en el Perú, ir al inicio">
          <svg className="marca__icono" viewBox="0 0 32 32" aria-hidden="true">
            <path d="M6 20 12 14l4 3 7-9" fill="none" stroke="#4ADE80" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="6" y="23" width="6" height="2.5" rx="1.25" fill="#38BDF8" />
            <rect x="13" y="23" width="6" height="2.5" rx="1.25" fill="#F59E0B" />
            <rect x="20" y="23" width="6" height="2.5" rx="1.25" fill="#22C55E" />
          </svg>
          <span>Residuos en el Perú</span>
        </a>
        <nav className="barra__nav" aria-label="Secciones">
          {ENLACES.map((c) => (
            <a
              key={c.id}
              href={`#${c.id}`}
              aria-current={activo === c.id ? 'true' : undefined}
            >
              {c.nombre}
            </a>
          ))}
        </nav>
        <a className="boton boton--claro" href={COLAB_URL} target="_blank" rel="noreferrer">
          Abrir el Colab
        </a>
      </div>
    </header>
  )
}
