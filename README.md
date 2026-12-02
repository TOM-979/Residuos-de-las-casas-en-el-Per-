# Residuos de las casas en el Perú: tablero de contexto

Fase 2 del trabajo final del Taller de Desarrollo de Aplicaciones con Machine Learning (SENATI, sección IA 502).

Muestra los 10 gráficos de la Fase 1 de forma interactiva, con filtros de año, región natural y departamento.
Los datos vienen del Ministerio del Ambiente (Plataforma Nacional de Datos Abiertos) y ya están dentro del proyecto en `public/datos.json`, así que no hace falta un servidor aparte.

## Cómo correrlo

```bash
npm install
npm run dev
```

Abre la dirección que muestra la terminal (normalmente http://localhost:5173).

Para revisar la versión final: `npm run build` y luego `npm run preview`.

## Estructura

| Carpeta o archivo | Qué contiene |
|---|---|
| `src/graficos/` | Los 10 gráficos (Recharts), uno por función |
| `src/components/` | Barra, portada, filtros, indicadores, capítulos y pie |
| `src/lib/` | Carga de datos, filtros y formato de números |
| `src/data.js` | Textos, integrantes y enlaces |
| `public/datos.json` | Datos limpios de generación y composición |
| `public/colab/` | Los 10 gráficos originales de Matplotlib (Fase 1) |
| `tools/preparar_datos.py` | Script que genera `datos.json` desde los CSV limpios del Colab |

## Regenerar los datos

```bash
python tools/preparar_datos.py generacion_limpio.csv composicion_limpio.csv public/datos.json
```

## Trabajo con ramas en GitHub

Cada integrante trabaja en su propia rama y la une a `main` con un pull request (solicitud de cambios).

```bash
git checkout -b feature/nombre-de-tu-parte
git add .
git commit -m "Describe lo que hiciste"
git push -u origin feature/nombre-de-tu-parte
```

Luego abre el pull request en GitHub, pide que otro compañero lo revise y únelo a `main`.

## Publicar en Vercel

1. Entra a vercel.com e inicia sesión con GitHub.
2. Elige "Add New Project" y selecciona el repositorio.
3. Vercel detecta Vite solo. Deja los valores por defecto y pulsa "Deploy".
4. Cada cambio que se una a `main` se publica de nuevo de forma automática.

## Integrantes

Jeampier Llamocca Agüero, Mayra Mallqui, Lia Malpartida y Thair Bazan.
