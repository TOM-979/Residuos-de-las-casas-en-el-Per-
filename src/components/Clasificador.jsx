import { useCallback, useEffect, useRef, useState } from 'react'
import { Icono } from './Iconos.jsx'
import { cargarModeloDemo } from '../lib/modeloDemo.js'

// Dirección del modelo de Teachable Machine (https://teachablemachine.withgoogle.com/models/XXXX/).
const URL_MODELO = (() => {
  const u = (import.meta.env.VITE_TM_MODEL_URL || '').trim()
  return u ? (u.endsWith('/') ? u : `${u}/`) : ''
})()

// Las 4 clases del modelo, con su color y en qué tacho va (colores de la NTP 900.058-2019).
const CLASES = [
  {
    id: 'plastico', nombre: 'Plástico', color: 'var(--rojo)', claves: ['plast'],
    tacho: 'Tacho verde de aprovechables',
    consejo: 'Si en tu zona separan por material, va al tacho blanco. Enjuágalo, sécalo y aplástalo para que ocupe menos.',
  },
  {
    id: 'carton', nombre: 'Cartón', color: 'var(--marron)', claves: ['cart', 'cardboard', 'papel', 'paper'],
    tacho: 'Tacho verde de aprovechables',
    consejo: 'Si separan por material, va al tacho azul de papel y cartón. Debe estar seco y sin grasa; dóblalo antes.',
  },
  {
    id: 'vidrio', nombre: 'Vidrio', color: 'var(--negro)', claves: ['vidr', 'glass'],
    tacho: 'Tacho verde de aprovechables',
    consejo: 'Si separan por material, va al tacho plomo. Quítale la tapa y, si está roto, envuélvelo en papel.',
  },
  {
    id: 'organico', nombre: 'Orgánico', color: 'var(--verde)', claves: ['org', 'comida', 'food'],
    tacho: 'Tacho marrón de orgánicos',
    consejo: 'Restos de comida, cáscaras y hojas. Sirven para hacer compost; no los mezcles con bolsas ni envases.',
  },
]

const normalizar = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
const claseDe = (etiqueta) => {
  const n = normalizar(etiqueta)
  return CLASES.find((c) => c.claves.some((k) => n.startsWith(k)))
}
const porcentaje = (p) => `${(p * 100).toFixed(1)} %`

export default function Clasificador() {
  const seccion = useRef(null)
  const imagen = useRef(null)
  const video = useRef(null)
  const flujo = useRef(null)
  const modelo = useRef(null)
  const pedido = useRef(0)

  const [cerca, setCerca] = useState(false)
  const [estado, setEstado] = useState('espera') // espera | cargando | listo | error
  const [modo, setModo] = useState('foto') // foto | camara
  const [vistaPrevia, setVistaPrevia] = useState(null)
  const [resultados, setResultados] = useState(null)
  const [aviso, setAviso] = useState('')
  const [dudoso, setDudoso] = useState(null) // nombre del objeto visto cuando no parece ninguno de los 4 materiales

  // 1. El modelo y TensorFlow.js solo se descargan cuando la persona se acerca a esta sección.
  useEffect(() => {
    if (cerca) return undefined
    const el = seccion.current
    if (!el || !('IntersectionObserver' in window)) {
      setCerca(true)
      return undefined
    }
    const obs = new IntersectionObserver(([e]) => e.isIntersecting && setCerca(true), { rootMargin: '400px 0px' })
    obs.observe(el)
    return () => obs.disconnect()
  }, [cerca])

  useEffect(() => {
    if (!cerca) return undefined
    let cancelado = false
    setEstado('cargando')
    // Con VITE_TM_MODEL_URL se usa el modelo propio; sin ella, el modo de demostración (MobileNet).
    const cargar = URL_MODELO
      ? import('@teachablemachine/image').then((tm) => tm.load(`${URL_MODELO}model.json`, `${URL_MODELO}metadata.json`))
      : cargarModeloDemo()
    cargar
      .then((m) => {
        if (cancelado) return
        modelo.current = m
        setEstado('listo')
      })
      .catch(() => !cancelado && setEstado('error'))
    return () => {
      cancelado = true
    }
  }, [cerca])

  const predecir = useCallback(async (fuente) => {
    if (!modelo.current || !fuente) return
    // Solo vale la respuesta de la última imagen: si una predicción anterior termina tarde, se descarta.
    const turno = ++pedido.current
    const r = await modelo.current.predict(fuente)
    if (turno !== pedido.current) return
    if (Array.isArray(r)) {
      setDudoso(null)
      setResultados(r)
    } else {
      setDudoso(r.dudoso ? r.visto || 'otro objeto' : null)
      setResultados(r.dudoso ? null : r.lista)
    }
  }, [])

  // 2. Foto subida: se analiza cuando la imagen termina de cargar (o cuando llega el modelo).
  useEffect(() => {
    if (estado === 'listo' && modo === 'foto' && vistaPrevia && imagen.current?.complete) predecir(imagen.current)
  }, [estado, modo, vistaPrevia, predecir])

  useEffect(() => () => vistaPrevia && URL.revokeObjectURL(vistaPrevia), [vistaPrevia])

  const elegirFoto = (e) => {
    const archivo = e.target.files?.[0]
    e.target.value = ''
    if (!archivo) return
    if (!archivo.type.startsWith('image/')) {
      setAviso('El archivo no es una imagen. Prueba con una foto JPG o PNG.')
      return
    }
    setAviso('')
    setResultados(null)
    setDudoso(null)
    setModo('foto')
    setVistaPrevia(URL.createObjectURL(archivo))
  }

  // 3. Cámara: se analiza el video unas 4 veces por segundo mientras está encendida.
  const apagarCamara = useCallback(() => {
    flujo.current?.getTracks().forEach((t) => t.stop())
    flujo.current = null
  }, [])

  useEffect(() => {
    if (modo !== 'camara') return undefined
    let cancelado = false
    let temporizador = 0

    const bucle = async () => {
      if (cancelado) return
      const v = video.current
      if (v && v.readyState >= 2 && modelo.current) await predecir(v).catch(() => {})
      temporizador = window.setTimeout(bucle, 250)
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setAviso('Este navegador no permite usar la cámara. Sube una foto.')
      setModo('foto')
      return undefined
    }
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 640 } }, audio: false })
      .then((s) => {
        if (cancelado) {
          s.getTracks().forEach((t) => t.stop())
          return
        }
        flujo.current = s
        if (video.current) {
          video.current.srcObject = s
          video.current.play().catch(() => {})
        }
        bucle()
      })
      .catch(() => {
        if (cancelado) return
        setAviso('No se pudo abrir la cámara. Revisa el permiso del navegador o sube una foto.')
        setModo('foto')
      })

    return () => {
      cancelado = true
      clearTimeout(temporizador)
      apagarCamara()
    }
  }, [modo, predecir, apagarCamara])

  const usarCamara = () => {
    setAviso('')
    setResultados(null)
    setDudoso(null)
    setVistaPrevia(null)
    setModo('camara')
  }

  // Congela el cuadro actual de la cámara como foto.
  const capturar = () => {
    const v = video.current
    if (!v || !v.videoWidth) return
    const lienzo = document.createElement('canvas')
    lienzo.width = v.videoWidth
    lienzo.height = v.videoHeight
    lienzo.getContext('2d').drawImage(v, 0, 0)
    lienzo.toBlob((b) => {
      if (!b) return
      setModo('foto')
      setVistaPrevia(URL.createObjectURL(b))
    }, 'image/jpeg', 0.92)
  }

  // Probabilidades ordenadas como las 4 clases; si el modelo usa otros nombres, se muestran tal cual.
  const filas = resultados
    ? (() => {
        const conocidas = CLASES.map((c) => {
          const r = resultados.find((x) => claseDe(x.className)?.id === c.id)
          return { ...c, p: r ? r.probability : 0, encontrada: Boolean(r) }
        })
        const extra = resultados
          .filter((x) => !claseDe(x.className))
          .map((x) => ({ id: x.className, nombre: x.className, color: 'var(--otros)', p: x.probability, encontrada: true }))
        return [...conocidas.filter((c) => c.encontrada), ...extra]
      })()
    : null
  const ganadora = filas ? filas.reduce((a, b) => (b.p > a.p ? b : a)) : null

  return (
    <section
      className="clasificador" id="clasificador" aria-labelledby="clasificador-t" ref={seccion}
      style={{ '--acento': 'var(--verde)' }}
    >
      <div className="clasificador__interior">
        <div className="encabezado">
          <h2 id="clasificador-t">Prueba el clasificador</h2>
          <p>
            El análisis mostró que el 75.1 % de la basura de las casas es orgánico, plástico, cartón o vidrio.
            Son justo las cuatro clases que reconoce el clasificador: sube una foto o usa la cámara y el modelo te
            dice qué material es y en qué tacho va.
          </p>
        </div>

        <div className="clasificador__panel">
            <div className="clasificador__entrada">
              <div className="clasificador__botones" role="group" aria-label="Elegir cómo enviar la imagen">
                <label className="boton boton--verde clasificador__subir">
                  <Icono tamano={18}>
                    <path d="M12 16V4m-5 5 5-5 5 5M5 20h14" />
                  </Icono>
                  Subir una foto
                  <input type="file" accept="image/*" onChange={elegirFoto} className="solo-lector" />
                </label>
                {modo === 'camara' ? (
                  <>
                    <button type="button" className="boton boton--oscuro" onClick={capturar}>
                      Tomar foto
                    </button>
                    <button type="button" className="boton boton--borde" onClick={() => setModo('foto')}>
                      Apagar cámara
                    </button>
                  </>
                ) : (
                  <button type="button" className="boton boton--borde" onClick={usarCamara}>
                    <Icono tamano={18}>
                      <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
                      <circle cx="12" cy="13" r="3.5" />
                    </Icono>
                    Usar la cámara
                  </button>
                )}
              </div>

              <div className="clasificador__vista">
                {modo === 'camara' ? (
                  <video ref={video} playsInline muted aria-label="Vista de la cámara" />
                ) : vistaPrevia ? (
                  <img
                    ref={imagen} src={vistaPrevia} alt="Foto que se está clasificando"
                    onLoad={(e) => predecir(e.currentTarget)}
                  />
                ) : (
                  <p className="clasificador__vacio">Aquí verás tu foto. Funciona mejor con un solo objeto y fondo liso.</p>
                )}
              </div>
              {aviso && (
                <p className="clasificador__error" role="alert">
                  {aviso}
                </p>
              )}
              <p className="clasificador__nota">La imagen se analiza en tu navegador; no se sube a ningún servidor.</p>
              {!URL_MODELO && (
                <p className="clasificador__nota">
                  Modo de demostración: usa MobileNet, un modelo general de reconocimiento de objetos, y agrupa lo que
                  ve en las cuatro clases mientras se entrena el modelo propio en Teachable Machine.
                </p>
              )}
            </div>

            <div className="clasificador__salida" aria-live="polite">
              {estado === 'cargando' && <p className="clasificador__estado">Cargando el modelo…</p>}
              {estado === 'error' && (
                <p className="clasificador__error" role="alert">
                  {URL_MODELO
                    ? 'No se pudo cargar el modelo. Revisa que VITE_TM_MODEL_URL apunte a un modelo publicado.'
                    : 'No se pudo descargar el modelo. Revisa tu conexión a internet y recarga la página.'}
                </p>
              )}
              {dudoso && (
                <p className="clasificador__estado clasificador__dudoso">
                  No parece plástico, cartón, vidrio ni orgánico (el modelo ve: {dudoso}). Prueba con un solo objeto y
                  fondo liso.
                </p>
              )}
              {estado === 'listo' && !ganadora && !dudoso && (
                <p className="clasificador__estado">Modelo listo. Sube una foto o usa la cámara.</p>
              )}
              {ganadora && (
                <>
                  <p className="clasificador__rotulo">Es</p>
                  <p className="clasificador__ganadora" style={{ color: ganadora.color }}>
                    {ganadora.nombre}
                  </p>
                  <p className="clasificador__seguridad">Seguridad del modelo: {porcentaje(ganadora.p)}</p>

                  <ul className="probabilidades">
                    {filas.map((f) => (
                      <li key={f.id}>
                        <span className="probabilidades__nombre">{f.nombre}</span>
                        <span className="probabilidades__carril" aria-hidden="true">
                          <span className="probabilidades__barra" style={{ width: `${f.p * 100}%`, background: f.color }} />
                        </span>
                        <span className="probabilidades__valor">{porcentaje(f.p)}</span>
                      </li>
                    ))}
                  </ul>

                  {ganadora.tacho && (
                    <div className="consejo" style={{ '--color-clase': ganadora.color }}>
                      <p className="consejo__titulo">{ganadora.tacho}</p>
                      <p>{ganadora.consejo}</p>
                      <p className="consejo__fuente">Colores de tachos según la NTP 900.058-2019.</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
      </div>
    </section>
  )
}
