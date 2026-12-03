import { COLAB_URL, FUENTES } from '../data.js'

export default function Cierre() {
  return (
    <section className="cierre" id="conclusion" aria-labelledby="conclusion-t" style={{ '--acento': 'var(--verde)' }}>
      <div className="cierre__interior">
        <div className="cierre__principal">
          <h2 id="conclusion-t">Por qué tiene sentido un clasificador</h2>
          <p className="cierre__destacado">
            Cerca del 75 % de lo que se bota en una casa es orgánico, plástico, cartón o vidrio. Esos son
            los cuatro materiales que el clasificador debe reconocer.
          </p>
          <p>
            La basura creció 30 % entre 2014 y 2024 y se concentra en la costa, sobre todo en Lima. Separar
            desde el inicio permite compostar lo orgánico y reciclar el resto.
          </p>
        </div>

        <div className="cierre__lado">
          <h3>De dónde salen los datos</h3>
          <p>
            Ministerio del Ambiente, en la Plataforma Nacional de Datos Abiertos. Son archivos CSV (datos
            separados por punto y coma).
          </p>
          <ul>
            {FUENTES.map((f) => (
              <li key={f.url}>
                <a href={f.url} target="_blank" rel="noreferrer">
                  {f.nombre}
                </a>
              </li>
            ))}
            <li>
              <a href={COLAB_URL} target="_blank" rel="noreferrer">
                Notebook de Colab con la limpieza y el código de los gráficos
              </a>
            </li>
          </ul>
          <h3>Una advertencia sobre 2019 y 2020</h3>
          <p>
            En esos años varias columnas de composición tienen valores muy distintos a los siguientes, por
            ejemplo tecnopor y residuos sanitarios. Parece un cambio en el registro, por eso no se compara
            el plástico entre esos años.
          </p>
        </div>
      </div>
    </section>
  )
}
