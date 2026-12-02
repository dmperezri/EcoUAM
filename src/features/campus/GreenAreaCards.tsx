import { areas } from '../../data/greenAreas'

export function GreenAreaCards() {
  return (
    <section className="green-areas" aria-labelledby="fichas-title">
      <h2 id="fichas-title">Fichas de áreas verdes</h2>
      <nav aria-label="Fichas de áreas verdes" className="green-area-links">
        {areas.map((area) => <a key={area.id} href={'#' + area.id}>{area.name}</a>)}
      </nav>
      <div className="green-area-grid">
        {areas.map((area) => {
          const [x, y, width, height, fullWidth] = area.bounds
          const scale = fullWidth / width * 100
          return (
            <article key={area.id} id={area.id} className="green-area-card">
              <figure>
                <div className="green-area-photo" style={{ aspectRatio: width + '/' + height }}>
                  <img src={`/album-uam/${area.photo}.png`} alt={area.alt} loading="lazy"
                    style={{ width: scale + '%', left: -x / width * 100 + '%', top: -y / height * 100 + '%' }} />
                </div>
                <figcaption>«{area.title}» · {area.author} · Álbum UAM Verde, p. {area.page}</figcaption>
              </figure>
              <div className="green-area-copy">
                <h3>{area.name}</h3>
                {'historical' in area && <p className="green-area-history">Foto histórica</p>}
                <p>{area.description}</p>
                <p>Flora registrada en el álbum <em>{area.species}</em>.</p>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
