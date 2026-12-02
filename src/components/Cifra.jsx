import { useEffect, useRef, useState } from 'react'

// Número que cuenta desde el valor anterior hasta el nuevo. El lector de pantalla solo oye el final.
export default function Cifra({ valor, formato, reducido }) {
  const [visto, setVisto] = useState(reducido ? valor : 0)
  const actual = useRef(visto)

  useEffect(() => {
    if (reducido) return undefined
    const desde = actual.current
    const inicio = performance.now()
    let cuadro
    const paso = (ahora) => {
      const t = Math.min(1, Math.max(0, (ahora - inicio) / 700))
      actual.current = desde + (valor - desde) * (1 - (1 - t) ** 4)
      setVisto(actual.current)
      if (t < 1) cuadro = requestAnimationFrame(paso)
    }
    cuadro = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(cuadro)
  }, [valor, reducido])

  return (
    <>
      <span aria-hidden="true">{formato(reducido ? valor : visto)}</span>
      <span className="solo-lector" aria-live="polite">{formato(valor)}</span>
    </>
  )
}
