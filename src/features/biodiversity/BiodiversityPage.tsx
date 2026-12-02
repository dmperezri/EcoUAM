import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Bird, ExternalLink, Flower2, Images, Leaf, MapPin, Search, Trees } from 'lucide-react'
import { NaturePhoto } from '../../components/NaturePhoto'
import { NatureSectionHeader } from '../../components/NatureSectionHeader'
import { ALBUM_BASE_URL, campusSpecies, getAlbumPhoto } from '../../data/album'
import type { SpeciesGroup } from '../../data/album'
import './biodiversity.css'

type Filter = 'Todas' | SpeciesGroup

const floraCount = campusSpecies.filter((item) => item.group === 'Flora').length
const faunaCount = campusSpecies.filter((item) => item.group === 'Fauna').length

function normalize(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

export function BiodiversityPage() {
  const [filter, setFilter] = useState<Filter>('Todas')
  const [params] = useSearchParams()
  const [query, setQuery] = useState(params.get('buscar') ?? '')

  const trimmed = normalize(query.trim())
  const visible = campusSpecies.filter((species) => {
    if (filter !== 'Todas' && species.group !== filter) return false
    if (!trimmed) return true
    const haystack = normalize(
      [
        species.commonName,
        species.scientificName,
        species.kind,
        species.family ?? '',
        species.locations.join(' '),
      ].join(' ')
    )
    return haystack.includes(trimmed)
  })

  return (
    <div className="page-container">
      <section className="campus-section">
        <NatureSectionHeader
          title="Biodiversidad"
          icon={Flower2}
          description="Explora las especies de flora y fauna registradas y verificadas en los senderos, plazas y jardines del campus UAM."
          artwork={<NaturePhoto photo="chilamate" />}
        />

        <div className="biodiversity-toolbar nature-glass">
          <div className="biodiversity-filters" role="group" aria-label="Filtrar por grupo biológico">
            <button type="button" aria-pressed={filter === 'Todas'} onClick={() => setFilter('Todas')}>
              <Flower2 size={17} aria-hidden="true" /> Todas ({campusSpecies.length})
            </button>
            <button type="button" aria-pressed={filter === 'Flora'} onClick={() => setFilter('Flora')}>
              <Leaf size={17} aria-hidden="true" /> Flora ({floraCount})
            </button>
            <button type="button" aria-pressed={filter === 'Fauna'} onClick={() => setFilter('Fauna')}>
              <Bird size={17} aria-hidden="true" /> Fauna ({faunaCount})
            </button>
          </div>

          <div className="biodiversity-search">
            <label htmlFor="species-search">Buscar especie o ubicación</label>
            <div className="biodiversity-search-box">
              <Search size={17} aria-hidden="true" />
              <input
                id="species-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Ej. guardabarranco, Tabebuia, arboretum…"
              />
            </div>
          </div>
        </div>

        <p className="biodiversity-status" role="status" aria-live="polite">
          Mostrando {visible.length} de {campusSpecies.length} especies documentadas en el campus.
        </p>

        {visible.length === 0 ? (
          <div className="biodiversity-empty nature-glass">
            <p>No se encontraron especies que coincidan con «{query.trim()}» en este filtro.</p>
            <button
              type="button"
              className="biodiversity-reset"
              onClick={() => {
                setFilter('Todas')
                setQuery('')
              }}
            >
              Mostrar todas
            </button>
          </div>
        ) : (
          <div className="biodiversity-grid">
            {visible.map((species) => {
              const photo = getAlbumPhoto(species.photoId)
              return (
                <article key={species.id} className="species-card nature-glass">
                  <div className="species-card-media">
                    <img
                      src={photo.image}
                      width={photo.width}
                      height={photo.height}
                      alt={photo.alt}
                      loading="lazy"
                    />
                    <div className="species-badges">
                      <span className="species-pill">{species.group} · {species.kind}</span>
                      {species.badge && (
                        <span className="species-pill species-pill-highlight">{species.badge}</span>
                      )}
                    </div>
                  </div>

                  <div className="species-card-body">
                    <h2>{species.commonName}</h2>
                    <p className="species-scientific"><em>{species.scientificName}</em></p>
                    {species.family && <p className="species-family">Familia {species.family}</p>}
                    <p className="species-note">{species.note}</p>
                    <p className="species-locations">
                      <MapPin size={16} aria-hidden="true" />
                      <span>{species.locations.join(' · ')}</span>
                    </p>

                    <div className="species-footer">
                      <span>Foto: {photo.author} (p. {species.albumPages.join(', ')})</span>
                      <Link className="species-gallery-link" to={`/galeria?foto=${photo.id}`}>
                        <Images size={15} aria-hidden="true" /> Ver ficha
                      </Link>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        <aside className="biodiversity-credits nature-glass" aria-labelledby="biodiversity-source-title">
          <h2 id="biodiversity-source-title">Respaldo taxonómico y documental</h2>
          <p>
            Las especies listadas provienen del <strong>Álbum del Concurso de Fotografía Ambiental UAM Verde</strong> (diciembre 2025), con revisión especializada del Ing. Ariel Salinas Sequeira (Biodiversidad y Recursos Naturales) y el Ing. Aldo Marcel Velásquez Olivas (Taxonomía Florística), bajo la Dirección de Investigación y Extensión Universitaria.
          </p>
          <div className="biodiversity-actions">
            <Link className="button-primary" to="/galeria">
              <Images size={17} aria-hidden="true" /> Abrir galería ambiental
            </Link>
            <Link className="button-secondary" to="/areas-verdes">
              <Trees size={17} aria-hidden="true" /> Ver áreas verdes
            </Link>
            <a className="button-secondary" href={ALBUM_BASE_URL} target="_blank" rel="noopener noreferrer">
              Álbum original <ExternalLink size={16} aria-hidden="true" />
              <span className="sr-only"> (abre en otra pestaña)</span>
            </a>
          </div>
        </aside>
      </section>
    </div>
  )
}
