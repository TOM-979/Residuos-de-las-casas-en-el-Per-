import { useEffect, useRef, useState } from 'react'
import { useEstado } from '../estado.js'
import { describirFiltro } from '../lib/datos.js'

const celda = (v) => {
  const t = String(v ?? '')
  return /[",\n\r]/.test(t) ? `"${t.replaceAll('"', '""')}"` : t
}

const limpiarNombre = (t) =>
  t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// Arma un CSV con los distritos del año y los filtros que se ven en pantalla.
function crearCsv({ datos, vista, anio }) {
  const comp = new Map()
  for (const f of vista.c) if (f.a === anio) comp.set(f.i, f)

  const cabecera = [
    'Ubigeo', 'Distrito', 'Provincia', 'Departamento', 'Región natural', 'Año', 'Población urbana',
    'Toneladas generadas', 'Kg por habitante al día', 'Orgánico (t)', 'Plástico (t)', 'Cartón (t)', 'Vidrio (t)', 'Otros (t)',
  ]
  const filas = vista.g
    .filter((f) => f.a === anio)
    .sort((a, b) => b.t - a.t)
    .map((f) => {
      const d = datos.dist[f.i]
      const c = comp.get(f.i)
      return [
        d.u, d.nombre, d.prov, f.dep, f.reg, f.a, f.p, f.t, f.g,
        c ? c.org : '', c ? c.pla : '', c ? c.car : '', c ? c.vid : '', c ? c.otr : '',
      ]
    })

  return '\ufeff' + [cabecera, ...filas].map((r) => r.map(celda).join(',')).join('\r\n')
}

const Icono = ({ children }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
)

// Acciones útiles de la página: compartir con los filtros actuales, descargar los datos e imprimir.
export default function Dock() {
  const { datos, vista, anio, region, dep } = useEstado()
  const [visible, setVisible] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const temporizador = useRef(0)

  useEffect(() => {
    let cuadro = 0
    const medir = () => {
      cuadro = 0
      setVisible(window.scrollY > 300)
    }
    const alDesplazar = () => {
      if (!cuadro) cuadro = requestAnimationFrame(medir)
    }
    medir()
    window.addEventListener('scroll', alDesplazar, { passive: true })
    return () => {
      window.removeEventListener('scroll', alDesplazar)
      if (cuadro) cancelAnimationFrame(cuadro)
      clearTimeout(temporizador.current)
    }
  }, [])

  const avisar = (texto) => {
    setMensaje(texto)
    clearTimeout(temporizador.current)
    temporizador.current = setTimeout(() => setMensaje(''), 2800)
  }

  const copiar = async (texto) => {
    try {
      await navigator.clipboard.writeText(texto)
      return true
    } catch {
      const area = document.createElement('textarea')
      area.value = texto
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      let ok = false
      try {
        ok = document.execCommand('copy')
      } catch {
        ok = false
      }
      area.remove()
      return ok
    }
  }

  const compartir = async () => {
    const url = window.location.href
    const datosCompartir = {
      title: document.title,
      text: `Residuos de las casas en el Perú: ${describirFiltro({ anio, region, dep })}`,
      url,
    }
    if (navigator.share) {
      try {
        await navigator.share(datosCompartir)
        return
      } catch (e) {
        if (e?.name === 'AbortError') return
      }
    }
    avisar((await copiar(url)) ? 'Enlace copiado, con los filtros actuales' : 'No se pudo copiar el enlace')
  }

  const descargar = () => {
    const csv = crearCsv({ datos, vista, anio })
    const lugar = dep || region || 'peru'
    const nombre = `residuos-${limpiarNombre(lugar)}-${anio}.csv`
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = nombre
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    avisar(`Descargando ${nombre}`)
  }

  const tab = visible ? 0 : -1

  return (
    <>
      <div className={`dock${visible ? ' dock--visible' : ''}`} role="group" aria-label="Acciones de la página" aria-hidden={!visible}>
        <button type="button" className="dock__boton" data-etiqueta="Compartir" aria-label="Compartir esta vista con los filtros actuales" onClick={compartir} tabIndex={tab}>
          <Icono>
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <path d="m8.6 13.5 6.8 4m0-11-6.8 4" />
          </Icono>
        </button>
        <button type="button" className="dock__boton" data-etiqueta="Descargar CSV" aria-label="Descargar los datos filtrados en CSV" onClick={descargar} tabIndex={tab}>
          <Icono>
            <path d="M12 3v12m-5-5 5 5 5-5M5 20h14" />
          </Icono>
        </button>
        <button type="button" className="dock__boton" data-etiqueta="Imprimir o guardar PDF" aria-label="Imprimir o guardar como PDF" onClick={() => window.print()} tabIndex={tab}>
          <Icono>
            <path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7z" />
          </Icono>
        </button>
      </div>
      <div className={`toast${mensaje ? ' toast--visible' : ''}`} role="status" aria-live="polite">
        {mensaje}
      </div>
    </>
  )
}
