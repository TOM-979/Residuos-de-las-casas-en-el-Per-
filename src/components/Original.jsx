import { useRef, useState } from 'react'

// Imagen de Matplotlib con ampliación en una ventana (se cierra con Esc, el botón o clic fuera).
export default function Original({ datos }) {
  const dialogo = useRef(null)
  const [abierto, setAbierto] = useState(false)
  const src = `${import.meta.env.BASE_URL}colab/${datos.archivo}`
  const alt = `${datos.titulo}. ${datos.texto}`

  const abrir = () => {
    setAbierto(true)
    dialogo.current.showModal()
  }

  return (
    <>
      <button type="button" className="original" onClick={abrir} aria-label={`Ampliar: ${datos.titulo}`}>
        <img src={src} alt={alt} width={datos.ancho} height={datos.alto} loading="lazy" decoding="async" />
        <span className="original__pista" aria-hidden="true">Ampliar</span>
      </button>
      <dialog
        ref={dialogo} className="visor" aria-label={datos.titulo} onClose={() => setAbierto(false)}
        onClick={(e) => e.target === dialogo.current && dialogo.current.close()}
      >
        <div className="visor__caja">
          <button type="button" className="boton boton--borde visor__cerrar" onClick={() => dialogo.current.close()}>
            Cerrar
          </button>
          <div className="visor__imagen">{abierto && <img src={src} alt={alt} width={datos.ancho} height={datos.alto} />}</div>
        </div>
      </dialog>
    </>
  )
}
