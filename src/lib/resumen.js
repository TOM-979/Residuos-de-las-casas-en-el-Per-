// Los 5 indicadores del tablero, calculados desde el datos.json "crudo" (mismas fórmulas que Indicadores.jsx).
// Lo usa la API (api/index.js) en GET /api/resumen.
export function calcularResumen(crudo, anio) {
  const gen = crudo.gen
  const comp = crudo.comp
  const anios = [...new Set(gen.a)].sort((a, b) => a - b)
  const elegido = anio ?? anios[anios.length - 1]

  const sumar = (a) => {
    let t = 0
    let p = 0
    for (let k = 0; k < gen.a.length; k++) {
      if (gen.a[k] !== a) continue
      t += gen.t[k]
      p += gen.p[k]
    }
    return { t, p }
  }

  const actual = sumar(elegido)
  const previo = sumar(elegido - 1)

  let total = 0
  let clasificable = 0
  for (let k = 0; k < comp.a.length; k++) {
    if (comp.a[k] !== elegido) continue
    const util = comp.org[k] + comp.pla[k] + comp.car[k] + comp.vid[k]
    clasificable += util
    total += util + comp.otr[k]
  }

  const r = (n, d) => Math.round(n * 10 ** d) / 10 ** d

  return {
    anio: elegido,
    toneladasGeneradas: r(actual.t, 0),
    cambioFrenteAnioAnterior: previo.t ? r((actual.t / previo.t - 1) * 100, 1) : null,
    poblacionUrbana: Math.round(actual.p),
    kgPorHabitanteDia: actual.p ? r((actual.t * 1000) / (actual.p * 365), 2) : null,
    toneladasClasificables: total ? r(clasificable, 0) : null,
    parteClasificable: total ? r((clasificable / total) * 100, 1) : null,
    unidades: {
      toneladasGeneradas: 'toneladas',
      cambioFrenteAnioAnterior: '%',
      poblacionUrbana: 'habitantes',
      kgPorHabitanteDia: 'kg por habitante al día',
      toneladasClasificables: 'toneladas (orgánico, plástico, cartón y vidrio)',
      parteClasificable: '% del total de residuos',
    },
  }
}
