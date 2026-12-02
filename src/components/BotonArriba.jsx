import { useEffect, useState } from 'react'

const RADIO = 24
const CIRCUNFERENCIA = 2 * Math.PI * RADIO

// Botón flotante para volver al inicio; el anillo muestra cuánto se ha leído de la página.
export default function BotonArriba() {
  const [visible, setVisible] = useState(false)
  const [avance, setAvance] = useState(0)

  useEffect(() => {
    let cuadro = 0
    const medir = () => {
      cuadro = 0
      const y = window.scrollY
      const max = document.documentElement.scrollHeight - window.innerHeight
      setVisible(y > 700)
      setAvance(max > 0 ? Math.round(Math.min(1, y / max) * 200) / 200 : 0)
    }
    const alDesplazar = () => {
      if (!cuadro) cuadro = requestAnimationFrame(medir)
    }
    medir()
    window.addEventListener('scroll', alDesplazar, { passive: true })
    window.addEventListener('resize', alDesplazar)
    return () => {
      window.removeEventListener('scroll', alDesplazar)
      window.removeEventListener('resize', alDesplazar)
      if (cuadro) cancelAnimationFrame(cuadro)
    }
  }, [])

  const subir = () => {
    const reducido = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reducido ? 'auto' : 'smooth' })
  }

  return (
    <button
      type="button"
      className={`arriba${visible ? ' arriba--visible' : ''}`}
      onClick={subir}
      aria-label="Volver al inicio de la página"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
    >
      <svg viewBox="0 0 52 52" aria-hidden="true">
        <circle className="arriba__anillo" cx="26" cy="26" r={RADIO} />
        <circle
          className="arriba__avance"
          cx="26"
          cy="26"
          r={RADIO}
          strokeDasharray={CIRCUNFERENCIA}
          strokeDashoffset={CIRCUNFERENCIA * (1 - avance)}
        />
        <path d="M26 33V19m-7 7 7-7 7 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}
