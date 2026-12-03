import { useEffect, useState } from 'react'
import { CAPITULOS } from '../data.js'

const SECCIONES = [
  { id: 'inicio', nombre: 'Inicio' },
  { id: 'problema', nombre: 'El problema' },
  ...CAPITULOS.map((c) => ({ id: c.id, nombre: c.nombre })),
  { id: 'clasificador', nombre: 'Clasificador' },
  { id: 'conclusion', nombre: 'Conclusión' },
]

// Puntos fijos al costado: muestran en qué parte vas y llevan a cada sección.
export default function NavLateral() {
  const [activo, setActivo] = useState('inicio')

  useEffect(() => {
    const secciones = SECCIONES.map((s) => document.getElementById(s.id)).filter(Boolean)
    const observador = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) if (e.isIntersecting) setActivo(e.target.id)
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    )
    secciones.forEach((s) => observador.observe(s))
    return () => observador.disconnect()
  }, [])

  return (
    <nav className="lateral" aria-label="Ir a una sección">
      <ul>
        {SECCIONES.map((s) => (
          <li key={s.id}>
            <a href={`#${s.id}`} data-nombre={s.nombre} aria-label={s.nombre} aria-current={activo === s.id ? 'true' : undefined} />
          </li>
        ))}
      </ul>
    </nav>
  )
}
