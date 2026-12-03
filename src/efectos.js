// Efectos visuales de la página (no tocan los gráficos ni los textos).
// - ocultarPrecarga(): cierra la pantalla de carga de index.html.
// - iniciarEfectos(): aparición al hacer scroll, contadores, barra con vidrio, brillo del cursor y más.

const ahora = () => (typeof performance !== 'undefined' ? performance.now() : 0)
const prefiere = (consulta) => Boolean(window.matchMedia?.(consulta).matches)
const sinMovimiento = () => prefiere('(prefers-reduced-motion: reduce)')
const punteroFino = () => prefiere('(hover: hover) and (pointer: fine)')

const MINIMO_PRECARGA = 1800 // ms desde que abre la página, para que la animación se vea completa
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
  const soportaVista = Boolean(window.CSS?.supports?.('animation-timeline: view()'))
  const raiz = document.documentElement

  /* 1. Barra superior con vidrio, progreso de lectura (si el navegador no lo hace solo) y fondo de la portada */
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
    if (!sinMov && y < 1400) raiz.style.setProperty('--py', (y * 0.18).toFixed(1))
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
    raiz.style.removeProperty('--py')
  })

  /* 2. Aparición al hacer scroll (con escalonado entre hermanos) */
  if (!sinMov && 'IntersectionObserver' in window) {
    const objetivos = [
      '.problema .encabezado', '.indicadores__titulo', '.indicador', '.resumen__dato',
      '.capitulo .encabezado', '.clasificador .encabezado', '.clasificador__panel', '.cierre__principal', '.cierre__lado', '.pie__interior > div',
    ]
    // Los gráficos y las tres tarjetas del problema ya se animan solos en navegadores modernos (CSS).
    if (!soportaVista) objetivos.push('.grafico', '.problema__lista li')

    const elementos = [...document.querySelectorAll(objetivos.join(','))]
    const contadorPorPadre = new Map()
    for (const el of elementos) {
      const n = contadorPorPadre.get(el.parentElement) ?? 0
      contadorPorPadre.set(el.parentElement, n + 1)
      el.style.setProperty('--rev-d', `${Math.min(n, 5) * 90}ms`)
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
            }, 1500)
          )
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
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

  /* 4. Brillo que sigue al cursor, inclinación 3D de los indicadores y de la cifra de la portada */
  if (fino) {
    let cuadroPuntero = 0
    let ultimo = null
    let previo = null
    const quitarInclinacion = (el) => {
      el?.style.removeProperty('--tx')
      el?.style.removeProperty('--ty')
    }
    const seguir = (e) => {
      ultimo = e
      if (cuadroPuntero) return
      cuadroPuntero = requestAnimationFrame(() => {
        cuadroPuntero = 0
        const el = ultimo.target.closest?.('.indicador, .grafico, .problema__lista li')
        if (previo && previo !== el) quitarInclinacion(previo)
        previo = el
        if (!el) return
        const caja = el.getBoundingClientRect()
        const x = ultimo.clientX - caja.left
        const y = ultimo.clientY - caja.top
        el.style.setProperty('--mx', `${x}px`)
        el.style.setProperty('--my', `${y}px`)
        if (!sinMov && el.classList.contains('indicador')) {
          el.style.setProperty('--ty', `${((x / caja.width - 0.5) * 12).toFixed(2)}deg`)
          el.style.setProperty('--tx', `${(-(y / caja.height - 0.5) * 12).toFixed(2)}deg`)
        }
      })
    }
    const salirVentana = () => quitarInclinacion(previo)
    document.addEventListener('pointermove', seguir, { passive: true })
    document.documentElement.addEventListener('mouseleave', salirVentana)
    limpiezas.push(() => {
      document.removeEventListener('pointermove', seguir)
      document.documentElement.removeEventListener('mouseleave', salirVentana)
      if (cuadroPuntero) cancelAnimationFrame(cuadroPuntero)
      quitarInclinacion(previo)
    })

    const portada = document.querySelector('.portada')
    const tarjeta = document.querySelector('.portada__cifra')
    if (!sinMov && portada && tarjeta) {
      const inclinar = (e) => {
        const caja = tarjeta.getBoundingClientRect()
        const dx = (e.clientX - (caja.left + caja.width / 2)) / (window.innerWidth / 2)
        const dy = (e.clientY - (caja.top + caja.height / 2)) / (window.innerHeight / 2)
        const lim = (v) => Math.max(-1, Math.min(1, v))
        tarjeta.style.setProperty('--ry', `${(lim(dx) * 6).toFixed(2)}deg`)
        tarjeta.style.setProperty('--rx', `${(-lim(dy) * 5).toFixed(2)}deg`)
      }
      const quieta = () => {
        tarjeta.style.setProperty('--ry', '0deg')
        tarjeta.style.setProperty('--rx', '0deg')
      }
      portada.addEventListener('pointermove', inclinar, { passive: true })
      portada.addEventListener('pointerleave', quieta)
      limpiezas.push(() => {
        portada.removeEventListener('pointermove', inclinar)
        portada.removeEventListener('pointerleave', quieta)
        tarjeta.style.removeProperty('--ry')
        tarjeta.style.removeProperty('--rx')
      })
    }
  }

  /* 5. Botones magnéticos: se acercan un poco al cursor */
  if (fino && !sinMov) {
    const botones = [...document.querySelectorAll('.portada__acciones .boton, .barra .boton')]
    for (const boton of botones) {
      const mover = (e) => {
        const c = boton.getBoundingClientRect()
        boton.style.setProperty('--mgx', `${((e.clientX - (c.left + c.width / 2)) * 0.22).toFixed(1)}px`)
        boton.style.setProperty('--mgy', `${((e.clientY - (c.top + c.height / 2)) * 0.3).toFixed(1)}px`)
      }
      const soltar = () => {
        boton.style.removeProperty('--mgx')
        boton.style.removeProperty('--mgy')
      }
      boton.addEventListener('pointermove', mover, { passive: true })
      boton.addEventListener('pointerleave', soltar)
      limpiezas.push(() => {
        boton.removeEventListener('pointermove', mover)
        boton.removeEventListener('pointerleave', soltar)
        soltar()
      })
    }
  }

  /* 6. Aro que sigue al cursor y crece sobre enlaces y botones */
  if (fino && !sinMov) limpiezas.push(iniciarCursor())

  /* 7. Partículas interactivas en la portada (huyen del cursor; un clic las dispersa) */
  if (!sinMov && fino && 'IntersectionObserver' in window && 'ResizeObserver' in window) {
    const portada = document.querySelector('.portada')
    if (portada) limpiezas.push(iniciarParticulas(portada))
  }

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

function iniciarParticulas(portada) {
  const lienzo = document.createElement('canvas')
  lienzo.className = 'portada__particulas'
  lienzo.setAttribute('aria-hidden', 'true')
  portada.insertBefore(lienzo, portada.firstChild)

  const ctx = lienzo.getContext('2d')
  if (!ctx) {
    lienzo.remove()
    return () => {}
  }

  // Colores de los materiales: orgánico, plástico, cartón y vidrio.
  const COLORES = ['74,222,128', '56,189,248', '245,158,11', '45,212,191']
  const DISTANCIA = 110
  const RADIO_RATON = 140
  const raton = { x: -9999, y: -9999 }
  let ancho = 0
  let alto = 0
  let particulas = []
  let cuadro = 0
  let enPantalla = true

  const crear = () => {
    const n = Math.round(Math.min(85, Math.max(24, (ancho * alto) / 15000)))
    particulas = Array.from({ length: n }, () => {
      const vx = (Math.random() - 0.5) * 0.36
      const vy = (Math.random() - 0.5) * 0.36
      return {
        x: Math.random() * ancho, y: Math.random() * alto, vx, vy, bx: vx, by: vy,
        r: 1.6 + Math.random() * 2.8, c: COLORES[Math.floor(Math.random() * COLORES.length)],
      }
    })
  }

  const medir = () => {
    const caja = portada.getBoundingClientRect()
    ancho = caja.width
    alto = caja.height
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    lienzo.width = Math.round(ancho * dpr)
    lienzo.height = Math.round(alto * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    crear()
  }

  const pintar = () => {
    cuadro = 0
    ctx.clearRect(0, 0, ancho, alto)

    for (const p of particulas) {
      const dx = p.x - raton.x
      const dy = p.y - raton.y
      const d2 = dx * dx + dy * dy
      if (d2 < RADIO_RATON * RADIO_RATON && d2 > 0.01) {
        const d = Math.sqrt(d2)
        const fuerza = (1 - d / RADIO_RATON) * 1.4
        p.vx += (dx / d) * fuerza
        p.vy += (dy / d) * fuerza
      }
      p.vx += (p.bx - p.vx) * 0.04
      p.vy += (p.by - p.vy) * 0.04
      const v = Math.hypot(p.vx, p.vy)
      if (v > 6) {
        p.vx = (p.vx / v) * 6
        p.vy = (p.vy / v) * 6
      }
      p.x += p.vx
      p.y += p.vy
      if (p.x < -10) p.x = ancho + 10
      else if (p.x > ancho + 10) p.x = -10
      if (p.y < -10) p.y = alto + 10
      else if (p.y > alto + 10) p.y = -10
    }

    ctx.lineWidth = 1
    for (let i = 0; i < particulas.length; i++) {
      const a = particulas[i]
      for (let j = i + 1; j < particulas.length; j++) {
        const b = particulas[j]
        const dx = a.x - b.x
        const dy = a.y - b.y
        const d2 = dx * dx + dy * dy
        if (d2 > DISTANCIA * DISTANCIA) continue
        const alfa = (1 - Math.sqrt(d2) / DISTANCIA) * 0.22
        ctx.strokeStyle = `rgba(186,230,253,${alfa.toFixed(3)})`
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.stroke()
      }
      const mx = a.x - raton.x
      const my = a.y - raton.y
      const dm2 = mx * mx + my * my
      if (dm2 < 170 * 170) {
        ctx.strokeStyle = `rgba(74,222,128,${((1 - Math.sqrt(dm2) / 170) * 0.5).toFixed(3)})`
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(raton.x, raton.y)
        ctx.stroke()
      }
    }

    for (const p of particulas) {
      ctx.fillStyle = `rgba(${p.c},0.16)`
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.r * 3.2, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = `rgba(${p.c},0.92)`
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
      ctx.fill()
    }

    if (enPantalla && !document.hidden) cuadro = requestAnimationFrame(pintar)
  }

  const arrancar = () => {
    if (!cuadro && enPantalla && !document.hidden) cuadro = requestAnimationFrame(pintar)
  }

  const mover = (e) => {
    const caja = portada.getBoundingClientRect()
    raton.x = e.clientX - caja.left
    raton.y = e.clientY - caja.top
  }
  const salir = () => {
    raton.x = -9999
    raton.y = -9999
  }
  // Un clic (o toque) en la portada dispersa las partículas cercanas.
  const explotar = (e) => {
    if (e.target.closest?.('a, button')) return
    const caja = portada.getBoundingClientRect()
    const cx = e.clientX - caja.left
    const cy = e.clientY - caja.top
    for (const p of particulas) {
      const dx = p.x - cx
      const dy = p.y - cy
      const d = Math.hypot(dx, dy) || 1
      if (d < 240) {
        const fuerza = (1 - d / 240) * 7
        p.vx += (dx / d) * fuerza
        p.vy += (dy / d) * fuerza
      }
    }
  }

  const visibilidad = new IntersectionObserver(([entrada]) => {
    enPantalla = entrada.isIntersecting
    arrancar()
  })
  visibilidad.observe(portada)
  const tamanio = new ResizeObserver(medir)
  tamanio.observe(portada)
  document.addEventListener('visibilitychange', arrancar)
  portada.addEventListener('pointermove', mover, { passive: true })
  portada.addEventListener('pointerleave', salir)
  portada.addEventListener('pointerdown', explotar)

  medir()
  arrancar()

  return () => {
    if (cuadro) cancelAnimationFrame(cuadro)
    visibilidad.disconnect()
    tamanio.disconnect()
    document.removeEventListener('visibilitychange', arrancar)
    portada.removeEventListener('pointermove', mover)
    portada.removeEventListener('pointerleave', salir)
    portada.removeEventListener('pointerdown', explotar)
    lienzo.remove()
  }
}
