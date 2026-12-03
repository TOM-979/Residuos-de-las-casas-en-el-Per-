// Efectos visuales de la página (no tocan los gráficos ni los textos).
// - ocultarPrecarga(): cierra la pantalla de carga de index.html.
// - iniciarEfectos(): sombra de la barra, progreso de lectura, aparición al hacer scroll, contadores y aro del cursor.
// Todo respeta prefers-reduced-motion: con movimiento reducido el contenido aparece tal cual.

const ahora = () => (typeof performance !== 'undefined' ? performance.now() : 0)
const prefiere = (consulta) => Boolean(window.matchMedia?.(consulta).matches)
const sinMovimiento = () => prefiere('(prefers-reduced-motion: reduce)')
const punteroFino = () => prefiere('(hover: hover) and (pointer: fine)')

const MINIMO_PRECARGA = 900 // ms desde que abre la página, para que la animación se vea completa
let promesaPrecarga = null

export function ocultarPrecarga() {
  if (promesaPrecarga) return promesaPrecarga

  promesaPrecarga = new Promise((resolver) => {
    const cargador = document.getElementById('precarga')
    if (!cargador) {
      document.body.classList.remove('cargando')
      resolver()
      return
    }

    const espera = sinMovimiento() ? 0 : Math.max(0, MINIMO_PRECARGA - ahora())
    setTimeout(() => {
      clearInterval(window.__pcIntervalo)
      cargador.classList.add('pc--fin') // la barra llega al 100 %
      setTimeout(() => {
        cargador.classList.add('pc--fuera') // la pantalla sube y deja ver la página
        document.body.classList.remove('cargando') // la portada empieza a animarse
        setTimeout(() => {
          cargador.remove()
          resolver()
        }, 750)
      }, 350)
    }, espera)
  })

  return promesaPrecarga
}

export function iniciarEfectos() {
  const limpiezas = []
  const sinMov = sinMovimiento()
  const fino = punteroFino()
  const soportaVista = Boolean(window.CSS?.supports?.('animation-timeline: scroll()'))
  const raiz = document.documentElement

  /* 1. Barra superior con sombra al bajar y progreso de lectura (si el navegador no lo hace solo) */
  const barra = document.querySelector('.barra')
  if (!soportaVista) raiz.classList.add('js-progreso')

  let cuadro = 0
  const alDesplazar = () => {
    cuadro = 0
    const y = window.scrollY
    barra?.classList.toggle('barra--scroll', y > 12)
    if (!soportaVista) {
      const max = raiz.scrollHeight - window.innerHeight
      barra?.style.setProperty('--progreso', max > 0 ? Math.min(1, y / max).toFixed(4) : '0')
    }
  }
  const pedirCuadro = () => {
    if (!cuadro) cuadro = requestAnimationFrame(alDesplazar)
  }
  alDesplazar()
  window.addEventListener('scroll', pedirCuadro, { passive: true })
  limpiezas.push(() => {
    window.removeEventListener('scroll', pedirCuadro)
    if (cuadro) cancelAnimationFrame(cuadro)
    barra?.classList.remove('barra--scroll')
    raiz.classList.remove('js-progreso')
  })

  /* 2. Aparición al hacer scroll: empieza cuando se ve el 10 % del elemento y llega a opacidad 1
        en 300 ms como máximo (240 ms de transición + hasta 60 ms de escalonado entre hermanos). */
  if (!sinMov && 'IntersectionObserver' in window) {
    const objetivos = [
      '.problema .encabezado', '.problema__lista li', '.indicadores__titulo', '.indicador',
      '.capitulo .encabezado', '.grafico', '.clasificador .encabezado', '.clasificador__panel', '.cierre__principal', '.cierre__lado', '.pie__bloque',
    ]
    const elementos = [...document.querySelectorAll(objetivos.join(','))].filter((el) => {
      // Lo que ya está en pantalla al cargar se deja quieto (no parpadea).
      const caja = el.getBoundingClientRect()
      return caja.top > window.innerHeight
    })
    const contadorPorPadre = new Map()
    for (const el of elementos) {
      const n = contadorPorPadre.get(el.parentElement) ?? 0
      contadorPorPadre.set(el.parentElement, n + 1)
      el.style.setProperty('--rev-d', `${Math.min(n, 2) * 30}ms`)
      el.classList.add('rev')
    }

    const temporizadores = []
    const observador = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) {
          if (!entrada.isIntersecting) continue
          const el = entrada.target
          observador.unobserve(el)
          el.classList.add('rev--visto')
          // Al terminar, se quitan las clases para que el elemento vuelva a sus estilos normales.
          temporizadores.push(
            setTimeout(() => {
              el.classList.remove('rev', 'rev--visto')
              el.style.removeProperty('--rev-d')
            }, 400)
          )
        }
      },
      { threshold: 0.1 }
    )
    elementos.forEach((el) => observador.observe(el))

    limpiezas.push(() => {
      observador.disconnect()
      temporizadores.forEach(clearTimeout)
      for (const el of elementos) {
        el.classList.remove('rev', 'rev--visto')
        el.style.removeProperty('--rev-d')
      }
    })
  }

  /* 3. Contadores de la portada (4.83 → 6.30, 30 %, 71 %...). Al terminar vuelve el texto original. */
  if (!sinMov && 'IntersectionObserver' in window) {
    const nodos = [...document.querySelectorAll('.cifra__valor > span, .resumen dt')]
      .map((el) => {
        const texto = el.firstChild
        if (!texto || texto.nodeType !== 3) return null
        const original = texto.nodeValue
        const m = /^\s*(\d+(?:\.\d+)?)(\D*)$/.exec(original)
        if (!m) return null
        return { el, texto, original, final: parseFloat(m[1]), dec: (m[1].split('.')[1] || '').length, sufijo: m[2] }
      })
      .filter(Boolean)

    const cuadros = new Map()
    const escribir = (c, valor) => {
      c.texto.nodeValue = `${valor.toFixed(c.dec)}${c.sufijo}`
    }
    nodos.forEach((c) => escribir(c, 0))

    const animar = (c) => {
      const inicio = ahora()
      const duracion = 1500
      const paso = () => {
        const p = Math.min(1, (ahora() - inicio) / duracion)
        const suave = 1 - Math.pow(1 - p, 4)
        if (p < 1) {
          escribir(c, c.final * suave)
          cuadros.set(c, requestAnimationFrame(paso))
        } else {
          c.texto.nodeValue = c.original
        }
      }
      paso()
    }

    const observadorNumeros = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) {
          if (!entrada.isIntersecting) continue
          observadorNumeros.unobserve(entrada.target)
          const c = nodos.find((n) => n.el === entrada.target)
          if (c) animar(c)
        }
      },
      { threshold: 0.6 }
    )
    nodos.forEach((c) => observadorNumeros.observe(c.el))

    limpiezas.push(() => {
      observadorNumeros.disconnect()
      cuadros.forEach((id) => cancelAnimationFrame(id))
      nodos.forEach((c) => {
        c.texto.nodeValue = c.original
      })
    })
  }

  /* 4. Aro que sigue al cursor y crece sobre enlaces y botones (solo con ratón) */
  if (fino && !sinMov) limpiezas.push(iniciarCursor())

  return () => limpiezas.forEach((f) => f())
}

function iniciarCursor() {
  const aro = document.createElement('div')
  aro.className = 'cursor'
  aro.setAttribute('aria-hidden', 'true')
  document.body.appendChild(aro)

  let x = -100
  let y = -100
  let ax = -100
  let ay = -100
  let cuadro = 0

  const bucle = () => {
    ax += (x - ax) * 0.22
    ay += (y - ay) * 0.22
    aro.style.transform = `translate3d(${ax.toFixed(1)}px, ${ay.toFixed(1)}px, 0)`
    cuadro = Math.abs(x - ax) + Math.abs(y - ay) > 0.2 ? requestAnimationFrame(bucle) : 0
  }
  const mover = (e) => {
    x = e.clientX
    y = e.clientY
    aro.classList.add('cursor--on')
    aro.classList.toggle('cursor--sobre', Boolean(e.target.closest?.('a, button, select, summary, label, input, .original')))
    if (!cuadro) cuadro = requestAnimationFrame(bucle)
  }
  const presionar = () => aro.classList.add('cursor--presion')
  const soltar = () => aro.classList.remove('cursor--presion')
  const salir = () => aro.classList.remove('cursor--on')

  document.addEventListener('pointermove', mover, { passive: true })
  document.addEventListener('pointerdown', presionar)
  document.addEventListener('pointerup', soltar)
  document.documentElement.addEventListener('mouseleave', salir)

  return () => {
    document.removeEventListener('pointermove', mover)
    document.removeEventListener('pointerdown', presionar)
    document.removeEventListener('pointerup', soltar)
    document.documentElement.removeEventListener('mouseleave', salir)
    if (cuadro) cancelAnimationFrame(cuadro)
    aro.remove()
  }
}
