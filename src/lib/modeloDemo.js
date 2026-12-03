// Modo de demostración del clasificador: si no hay modelo propio de Teachable Machine (VITE_TM_MODEL_URL),
// se usa MobileNet, un modelo general ya entrenado con 1,000 objetos (ImageNet; es la misma base de
// Teachable Machine). Sus categorías se agrupan en las 4 clases del proyecto.

const GRUPOS = {
  'Plástico': [
    'water bottle', 'pop bottle', 'plastic bag', 'water jug', 'pill bottle', 'lotion', 'sunscreen',
    'hair spray', 'shower cap', 'bucket', 'packet', 'soap dispenser', 'band aid',
  ],
  'Cartón': [
    'carton', 'envelope', 'paper towel', 'toilet tissue', 'book jacket', 'comic book', 'menu', 'binder',
    'tray', 'crossword puzzle', 'jigsaw puzzle',
  ],
  'Vidrio': [
    'beer bottle', 'wine bottle', 'beer glass', 'goblet', 'red wine', 'vase', 'perfume', 'measuring cup',
    'pitcher', 'whiskey jug', 'cocktail shaker', 'eggnog', 'saltshaker', 'wine glass',
  ],
  'Orgánico': [
    'banana', 'orange', 'lemon', 'granny smith', 'strawberry', 'pineapple', 'pomegranate', 'fig',
    'custard apple', 'jackfruit', 'corn', 'ear', 'broccoli', 'cauliflower', 'cucumber', 'zucchini',
    'head cabbage', 'bell pepper', 'mushroom', 'acorn squash', 'butternut squash', 'spaghetti squash',
    'artichoke', 'cardoon', 'hay', 'pizza', 'hotdog', 'cheeseburger', 'bagel', 'pretzel', 'french loaf',
    'mashed potato', 'guacamole', 'burrito', 'meat loaf', 'potpie', 'trifle', 'ice cream', 'carbonara',
    'consomme', 'hot pot', 'dough', 'plate', 'acorn', 'buckeye', 'daisy', 'rapeseed',
  ],
}

const CLASE_DE = new Map()
for (const [clase, nombres] of Object.entries(GRUPOS)) for (const n of nombres) CLASE_DE.set(n, clase)

// Por debajo de esta suma, el objeto no se parece a ninguno de los 4 materiales.
const MINIMO = 0.1

export async function cargarModeloDemo() {
  const mobilenet = await import('@tensorflow-models/mobilenet')
  const modelo = await mobilenet.load(1, 1.0)

  return {
    demo: true,
    async predict(fuente) {
      const top = await modelo.classify(fuente, 30)
      const suma = { 'Plástico': 0, 'Cartón': 0, 'Vidrio': 0, 'Orgánico': 0 }
      for (const t of top) {
        const nombre = t.className.split(',')[0].trim().toLowerCase()
        const clase = CLASE_DE.get(nombre)
        if (clase) suma[clase] += t.probability
      }
      const total = Object.values(suma).reduce((a, b) => a + b, 0)
      const lista = Object.entries(suma).map(([className, s]) => ({
        className,
        probability: total ? s / total : 0,
      }))
      return { lista, dudoso: total < MINIMO, visto: top[0]?.className.split(',')[0] }
    },
  }
}
