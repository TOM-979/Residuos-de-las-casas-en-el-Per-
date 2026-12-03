// Datos tomados del notebook de la Fase 1 (TrabajoFinal_Fase1_Residuos).
// Los datos de los gráficos están en public/datos.json (ver tools/preparar_datos.py).

export const COLAB_URL =
  'https://colab.research.google.com/drive/1Bx963Aadpdf9OmlEpyicMVYGOGnf2fGW?usp=sharing'

export const REPO_URL = 'https://github.com/TOM-979/Residuos-de-las-casas-en-el-Per-'

export const MARCA = {
  nombre: 'Residuos de las casas en el Perú',
  corto: 'Residuos en el Perú',
  periodo: '2014 a 2024',
}

export const FUENTES = [
  {
    nombre: 'Generación de residuos por distrito, 2014 a 2024',
    url: 'https://www.datosabiertos.gob.pe/sites/default/files/1.%20DataSet%20Generaci%C3%B3n%20Anual%20de%20residuos%20s%C3%B3lidos%20domiciliario_Distrital_2014_2024.csv',
  },
  {
    nombre: 'Composición de residuos por distrito, 2019 a 2024',
    url: 'https://www.datosabiertos.gob.pe/sites/default/files/1.%20DataSet%20Composici%C3%B3n%20Anual%20de%20residuos%20domiciliarios_Distrital_2019_2024.csv',
  },
]

export const INTEGRANTES = [
  'Jaenpier Llamocca Aguero',
  'Mayra Mallqui',
  'Thair Bazan',
  'Lia Malpartida',
]

// Millones de toneladas por año (gráfico 1)
export const SERIE = [
  { anio: 2014, valor: 4.83 },
  { anio: 2015, valor: 4.91 },
  { anio: 2016, valor: 4.9 },
  { anio: 2017, valor: 4.96 },
  { anio: 2018, valor: 5.22 },
  { anio: 2019, valor: 5.45 },
  { anio: 2020, valor: 5.53 },
  { anio: 2021, valor: 5.75 },
  { anio: 2022, valor: 5.92 },
  { anio: 2023, valor: 6.09 },
  { anio: 2024, valor: 6.3 },
]

export const CIFRAS = [
  { valor: '30 %', texto: 'más basura en 2024 que en 2014' },
  { valor: '71 %', texto: 'sale de la costa (2024)' },
  { valor: '56.8 %', texto: 'es orgánico (2024)' },
  { valor: '75 %', texto: 'es orgánico, plástico, cartón o vidrio' },
]

export const CAPITULOS = [
  {
    id: 'crecimiento',
    acento: 'rojo',
    nombre: 'Crecimiento',
    pregunta: '¿Cuánto creció la basura?',
    intro:
      'En todo el país la basura de las casas aumentó 30 % en diez años. Usa los filtros para ver cómo cambia en cada región o departamento.',
    graficos: [1, 2],
  },
  {
    id: 'materiales',
    acento: 'verde',
    nombre: 'Materiales',
    pregunta: '¿De qué está hecha?',
    intro:
      'Más de la mitad es orgánico. Con el plástico, el cartón y el vidrio se llega a cerca de 75 %, que es lo que un clasificador puede separar.',
    graficos: [3, 7],
  },
  {
    id: 'territorio',
    acento: 'marron',
    nombre: 'Territorio',
    pregunta: '¿Dónde se genera?',
    intro:
      'Lima y el Callao reúnen los distritos que más generan. Ahí los módulos de reciclaje tendrían más uso.',
    graficos: [4, 5, 6],
  },
  {
    id: 'habitante',
    acento: 'negro',
    nombre: 'Por habitante',
    pregunta: '¿Cuánto bota cada persona?',
    intro:
      'En el país cada habitante urbano bota entre 0.53 y 0.64 kilogramos al día según la región. El total crece con la población.',
    graficos: [8, 10, 9],
  },
]

// Gráficos originales de la Fase 1 (Matplotlib), copiados en public/colab/.
// Menú y secciones: cada una con su color de acento (variables de styles.css).
export const SECCIONES = [
  { id: 'inicio', nombre: 'Inicio', acento: 'negro', enMenu: false },
  { id: 'problema', nombre: 'El problema', acento: 'negro' },
  ...CAPITULOS.map((c) => ({ id: c.id, nombre: c.nombre, acento: c.acento })),
  { id: 'clasificador', nombre: 'Clasificador', acento: 'verde' },
  { id: 'conclusion', nombre: 'Conclusión', acento: 'verde' },
]

export const ORIGINALES = {
  1: { archivo: '01_lineas_total_anual.png', ancho: 2180, alto: 1080, titulo: 'La basura de las casas subió 30 % entre 2014 y 2024', texto: 'Pasó de 4.83 a 6.30 millones de toneladas al año. Es el punto de partida del problema: cada vez hay más residuos que manejar.' },
  2: { archivo: '02_lineas_region.png', ancho: 2180, alto: 1080, titulo: 'La costa genera mucho más y es la que más toneladas sumó', texto: 'En 2024 la costa generó 4.48 millones de toneladas, la sierra 1.20 y la selva 0.61.' },
  3: { archivo: '03_anillo_materiales.png', ancho: 1980, alto: 1392, titulo: 'Tres de cada cuatro kilos se pueden clasificar', texto: 'En 2024 lo orgánico fue 56.8 %, el plástico 11.4 %, el cartón 4.1 % y el vidrio 2.8 %.' },
  4: { archivo: '04_anillo_region.png', ancho: 1980, alto: 1190, titulo: 'La costa concentra el 71 % de la basura', texto: 'De los 6.30 millones de toneladas de 2024, la sierra aportó 19.0 % y la selva 9.8 %.' },
  5: { archivo: '05_barras_h_departamentos.png', ancho: 2180, alto: 1180, titulo: 'Lima genera 7.4 veces más que el segundo departamento', texto: 'En 2024 Lima generó 2,772 miles de toneladas y La Libertad, que le sigue, 375 miles.' },
  6: { archivo: '06_barras_h_distritos.png', ancho: 2179, alto: 1280, titulo: 'San Juan de Lurigancho es el distrito que más basura genera', texto: 'En 2024 generó 286 miles de toneladas. Le siguen San Martín de Porres con 188 y Ate con 181.' },
  7: { archivo: '07_barras_v_organico.png', ancho: 1980, alto: 1180, titulo: 'Los residuos orgánicos crecen cada año', texto: 'Subieron 20 %, de 2.98 millones de toneladas en 2019 a 3.57 millones en 2024.' },
  8: { archivo: '08_barras_v_habitante.png', ancho: 1780, alto: 1180, titulo: 'Un habitante de la costa bota más basura al día', texto: 'En 2024 fueron 0.64 kilogramos en la costa, 0.62 en la selva y 0.53 en la sierra.' },
  9: { archivo: '09_dispersion_poblacion.png', ancho: 2180, alto: 1280, titulo: 'A más población, más basura', texto: 'Cada punto es un distrito y la correlación es 0.99. Los ejes usan escala logarítmica.' },
  10: { archivo: '10_histograma_habitante.png', ancho: 2180, alto: 1080, titulo: 'El 68 % de los distritos bota de 0.40 a menos de 0.60 kg al día', texto: 'La mediana es 0.45 kilogramos por habitante al día.' },
}

export const PROBLEMA = [
  { titulo: 'Cada año hay más basura', texto: 'Las casas del país generaron 6.30 millones de toneladas en 2024, un 30 % más que en 2014.' },
  { titulo: 'Se concentra en pocos lugares', texto: 'La costa reúne el 71 % del total. Lima genera 7.4 veces más que el departamento que le sigue.' },
  { titulo: 'Gran parte se puede separar', texto: 'Cerca del 75 % es orgánico, plástico, cartón o vidrio: los materiales que un clasificador debe reconocer.' },
]
