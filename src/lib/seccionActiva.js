import { useEffect, useState } from 'react'

// Scrollspy: devuelve el id de la sección que ocupa la parte alta de la pantalla.
// Se recalcula al hacer scroll o cambiar el tamaño de la ventana (un cálculo por cuadro).
export function useSeccionActiva(ids) {
  const [activa, setActiva] = useState(ids[0])
  const clave = ids.join('|')

  useEffect(() => {
    let cuadro = 0
    const medir = () => {
      cuadro = 0
      const linea = window.innerHeight * 0.3
      const secciones = clave.split('|').map((id) => document.getElementById(id)).filter(Boolean)
      if (!secciones.length) return
      const alFinal = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      let actual = secciones[0].id
      for (const s of secciones) if (s.getBoundingClientRect().top <= linea) actual = s.id
      if (alFinal) actual = secciones[secciones.length - 1].id
      setActiva(actual)
    }
    const pedir = () => {
      if (!cuadro) cuadro = requestAnimationFrame(medir)
    }
    medir()
    window.addEventListener('scroll', pedir, { passive: true })
    window.addEventListener('resize', pedir)
    // Las secciones con datos aparecen después de la carga: se vuelve a medir cuando cambia el contenido.
    const cambios = new ResizeObserver(pedir)
    cambios.observe(document.body)
    return () => {
      window.removeEventListener('scroll', pedir)
      window.removeEventListener('resize', pedir)
      cambios.disconnect()
      if (cuadro) cancelAnimationFrame(cuadro)
    }
  }, [clave])

  return activa
}
