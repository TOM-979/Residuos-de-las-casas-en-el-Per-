# Residuos de las casas en el Perú

**Dashboard de contexto · 2014 a 2024**

Dashboard de contexto del trabajo final del Taller de Desarrollo de Aplicaciones con Machine Learning (SENATI, sección IA 502).

La página muestra, con datos del Ministerio del Ambiente (MINAM), cuánta basura generan las casas del Perú, de qué está hecha y dónde se concentra. Los 10 gráficos de la Fase 1 (Matplotlib, en Colab) aparecen junto a su versión interactiva, con filtros de año, región natural y departamento. Al final, la sección **Prueba el clasificador** usa un modelo de Teachable Machine que reconoce cuatro clases: plástico, cartón, vidrio y orgánico. Estos cuatro materiales suman el 75.1 % de la basura de las casas.

## Enlaces

| | |
|---|---|
| Página publicada (Vercel) | https://residuos-de-las-casas-en-el-per.vercel.app/ |
| Notebook de Colab (Fase 1) | https://colab.research.google.com/drive/1Bx963Aadpdf9OmlEpyicMVYGOGnf2fGW?usp=sharing |
| Repositorio | https://github.com/TOM-979/Residuos-de-las-casas-en-el-Per- |
| Datos: generación 2014 a 2024 (MINAM) | [datosabiertos.gob.pe](https://www.datosabiertos.gob.pe/sites/default/files/1.%20DataSet%20Generaci%C3%B3n%20Anual%20de%20residuos%20s%C3%B3lidos%20domiciliario_Distrital_2014_2024.csv) |
| Datos: composición 2019 a 2024 (MINAM) | [datosabiertos.gob.pe](https://www.datosabiertos.gob.pe/sites/default/files/1.%20DataSet%20Composici%C3%B3n%20Anual%20de%20residuos%20domiciliarios_Distrital_2019_2024.csv) |

## Tecnologías

- **React 18 + Vite 5**: la página y los 10 gráficos interactivos (Recharts).
- **Express**: API mínima en `api/index.js`, que corre como función en Vercel.
- **Teachable Machine** (`@teachablemachine/image` + `@tensorflow/tfjs`): el clasificador de imágenes. Funciona en el navegador y solo se descarga al llegar a su sección. Sin modelo propio usa MobileNet como demostración.
- **Vercel**: publicación del sitio y de la API.

## Cómo correrlo en local

Requisitos: Node.js 18 o superior.

```bash
npm install
cp .env.example .env.local   # y completa VITE_TM_MODEL_URL (opcional)
```

Un solo comando levanta la página y la API:

```bash
npm run dev   # página en http://localhost:5173 y API en http://localhost:5173/api/salud
```

Si cambias algo en `api/`, reinicia el servidor. `npm run api` sigue disponible para probar solo la API en http://localhost:3001.

Si la API no responde, la página lee la copia `public/datos.json`.

Para revisar la versión final: `npm run build` y luego `npm run preview`.

> En Windows, ejecuta los comandos desde la ruta con la letra de unidad en mayúscula (`C:\...`). Si la terminal abre la carpeta como `c:\...`, `vite build` puede fallar con el error `No matching HTML proxy module found`.

## Variables de entorno

| Variable | Para qué sirve | Ejemplo |
|---|---|---|
| `VITE_TM_MODEL_URL` | Dirección del modelo de imágenes de Teachable Machine (4 clases: Plástico, Cartón, Vidrio, Orgánico). Si está vacía, el clasificador funciona en **modo de demostración**. | `https://teachablemachine.withgoogle.com/models/XXXX/` |

### Modo de demostración del clasificador

Mientras no exista el modelo propio, el clasificador usa MobileNet (`@tensorflow-models/mobilenet`), un modelo general entrenado con 1,000 objetos de ImageNet y la misma base que usa Teachable Machine. Lo que reconoce se agrupa en las 4 clases (`src/lib/modeloDemo.js`): por ejemplo, *water bottle* pasa a Plástico, *wine bottle* a Vidrio, *carton* a Cartón y *banana* a Orgánico. Funciona bien con fotos de un solo objeto. El cartón es la clase más débil porque ImageNet no tiene "caja de cartón". Con `VITE_TM_MODEL_URL` definida se usa el modelo propio.

Para entrenar el modelo propio: en [teachablemachine.withgoogle.com](https://teachablemachine.withgoogle.com/train/image) crea un proyecto de imágenes con las clases **Plástico, Cartón, Vidrio y Orgánico**, carga unas 100 fotos por clase, entrena, pulsa "Exportar modelo" → "Subir mi modelo" y copia el enlace en `VITE_TM_MODEL_URL`.

Al ser una variable `VITE_`, su valor se incluye en la página durante el build. Después de cambiarla hay que volver a construir o desplegar.

## API

| Ruta | Respuesta |
|---|---|
| `GET /api/datos` | El contenido de `public/datos.json` (distritos, generación y composición). |
| `GET /api/resumen` | Los 5 indicadores de 2024: toneladas generadas, población urbana, kg por habitante al día, toneladas clasificables y parte clasificable. Acepta `?anio=2019`. |
| `GET /api/salud` | `{ "ok": true }` |

`vercel.json` redirige `/api/*` a la función `api/index.js` e incluye `public/datos.json` en ella.

## Estructura

| Carpeta o archivo | Qué contiene |
|---|---|
| `api/index.js` | API Express (exporta la app para Vercel) |
| `server/local.js` | Servidor de la API para desarrollo local |
| `src/components/` | Barra, portada, problema, filtros, indicadores, capítulos, clasificador, cierre y pie |
| `src/graficos/` | Los 10 gráficos (Recharts) |
| `src/lib/` | Carga de datos, filtros, formato de números, paleta, resumen de indicadores y scrollspy |
| `src/data.js` | Textos, secciones, integrantes y enlaces |
| `src/styles.css` | Estilos y paleta del sitio (variables en `:root`) |
| `public/datos.json` | Datos limpios de generación y composición |
| `public/colab/` | Los 10 gráficos originales de Matplotlib (Fase 1) |
| `tools/preparar_datos.py` | Script que genera `datos.json` desde los CSV limpios del Colab |

### Regenerar los datos

```bash
python tools/preparar_datos.py generacion_limpio.csv composicion_limpio.csv public/datos.json
```

## Estrategia de ramas

| Rama | Uso |
|---|---|
| `main` | Producción. Lo que está aquí se publica en Vercel. |
| `develop` | Integración. Aquí se juntan las tareas terminadas antes de pasar a `main`. |
| `feature/*` | Una rama por tarea o por integrante, creada desde `develop` (por ejemplo `feature/rediseno-ecoclasifica`). |

Flujo de trabajo:

```bash
git checkout develop
git pull
git checkout -b feature/nombre-de-la-tarea
# ... cambios ...
git add .
git commit -m "feat: describe el cambio"
git push -u origin feature/nombre-de-la-tarea
```

Luego se abre un pull request de `feature/*` hacia `develop`, otro integrante lo revisa y se une. Cuando `develop` está estable, se abre un pull request de `develop` hacia `main`.

Mensajes de commit: `feat:` (función nueva), `fix:` (corrección), `style:` (diseño), `docs:` (documentación).

## Publicar en Vercel

1. En vercel.com, "Add New Project" y elige el repositorio. Vercel detecta Vite.
2. En **Settings → Environment Variables** agrega `VITE_TM_MODEL_URL` con la dirección del modelo.
3. Pulsa "Deploy" (o "Redeploy" si el proyecto ya existía). Cada cambio que se une a `main` se publica solo.

## Integrantes

Jaenpier Llamocca Aguero, Mayra Mallqui, Thair Bazan y Lia Malpartida.
