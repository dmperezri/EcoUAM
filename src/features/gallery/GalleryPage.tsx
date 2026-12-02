import { useEffect, useRef, useState } from 'react'
import { campusSpecies } from '../../data/album'
import { Link, useSearchParams } from 'react-router-dom'
import { Award, ChevronLeft, ChevronRight, ExternalLink, Flower2, Images, MapPin, Sparkles, X } from 'lucide-react'
import { NaturePhoto } from '../../components/NaturePhoto'
import { NatureSectionHeader } from '../../components/NatureSectionHeader'
import { ALBUM_BASE_URL, albumPageUrl, albumPhotos } from '../../data/album'
import type { AlbumSection } from '../../data/album'
import './gallery.css'

type GalleryFilter = 'Todas' | AlbumSection | 'Premiadas'

const counts = {
  Todas: albumPhotos.length,
  Flora: albumPhotos.filter((photo) => photo.section === 'Flora').length,
  'Flora y Fauna': albumPhotos.filter((photo) => photo.section === 'Flora y Fauna').length,
  Fauna: albumPhotos.filter((photo) => photo.section === 'Fauna').length,
  Premiadas: albumPhotos.filter((photo) => Boolean(photo.award)).length,
} as const

const filters: readonly GalleryFilter[] = ['Todas', 'Flora', 'Flora y Fauna', 'Fauna', 'Premiadas']

export function GalleryPage() {
  const [filter, setFilter] = useState<GalleryFilter>('Todas')
  const [searchParams, setSearchParams] = useSearchParams()
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const lastOpenedId = useRef<string | null>(null)

  const selectedId = searchParams.get('foto')
  const activePhoto = selectedId ? albumPhotos.find((item) => item.id === selectedId) ?? null : null

  const visiblePhotos = albumPhotos.filter((photo) => {
    if (filter === 'Todas') return true
    if (filter === 'Premiadas') return Boolean(photo.award)
    return photo.section === filter
  })

  const navigationPool = activePhoto && visiblePhotos.some((item) => item.id === activePhoto.id)
    ? visiblePhotos
    : albumPhotos
  const activeIndex = activePhoto ? navigationPool.findIndex((item) => item.id === activePhoto.id) : -1

  function openPhoto(id: string) {
    lastOpenedId.current = id
    const next = new URLSearchParams(searchParams)
    next.set('foto', id)
    setSearchParams(next, { replace: true, preventScrollReset: true })
  }

  function closePhoto() {
    const returnId = activePhoto?.id ?? lastOpenedId.current
    const next = new URLSearchParams(searchParams)
    next.delete('foto')
    setSearchParams(next, { replace: true, preventScrollReset: true })
    if (returnId) {
      window.requestAnimationFrame(() => {
        triggerRefs.current[returnId]?.focus()
      })
    }
  }

  function stepPhoto(delta: number) {
    if (activeIndex < 0 || navigationPool.length === 0) return
    const nextIndex = (activeIndex + delta + navigationPool.length) % navigationPool.length
    openPhoto(navigationPool[nextIndex].id)
  }

  const isDialogOpen = activePhoto !== null

  useEffect(() => {
    if (isDialogOpen) {
      closeButtonRef.current?.focus()
    }
  }, [isDialogOpen])

  useEffect(() => {
    if (!activePhoto) return

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        closePhoto()
        return
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        stepPhoto(-1)
        return
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        stepPhoto(1)
        return
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])'
          )
        )
        if (focusables.length === 0) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  })

  return (
    <div className="page-container">
      <section className="campus-section">
        <NatureSectionHeader
          title="Galería ambiental"
          icon={Images}
          description="Fotografías reales capturadas por estudiantes, docentes y colaboradores en el Concurso de Fotografía Ambiental UAM Verde."
          artwork={<NaturePhoto photo="jaguar-jungle" />}
        />

        <div className="gallery-toolbar">
          <div className="gallery-filters" role="group" aria-label="Filtrar fotografías por categoría">
            {filters.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={filter === option}
                onClick={() => setFilter(option)}
              >
                {option === 'Premiadas' && <Award size={16} aria-hidden="true" />}
                {option} ({counts[option]})
              </button>
            ))}
          </div>
          <p className="gallery-count" role="status" aria-live="polite">
            {visiblePhotos.length} fotografías en vista
          </p>
        </div>

        <div className="gallery-grid">
          {visiblePhotos.map((photo) => (
            <article key={photo.id} className="gallery-card nature-glass">
              <div className="gallery-card-media">
                <img
                  src={photo.image}
                  width={photo.width}
                  height={photo.height}
                  alt={photo.alt}
                  loading="lazy"
                />
                <div className="gallery-badges">
                  <span className="gallery-pill">{photo.section}</span>
                  {photo.award && (
                    <span className="gallery-pill gallery-pill-award">
                      <Award size={13} aria-hidden="true" /> {photo.award}
                    </span>
                  )}
                  {photo.historical && (
                    <span className="gallery-pill gallery-pill-history">Foto histórica</span>
                  )}
                </div>
              </div>

              <div className="gallery-card-body">
                <h2>«{photo.title}»</h2>
                <p className="gallery-author">{photo.author}</p>
                <p className="gallery-description">{photo.description}</p>

                <div className="gallery-meta">
                  <span>
                    <MapPin size={15} aria-hidden="true" /> {photo.location}
                  </span>
                  <span>
                    <Sparkles size={15} aria-hidden="true" /> <em>{photo.speciesSummary}</em>
                  </span>
                </div>

                <div className="gallery-card-footer">
                  <span>Álbum UAM Verde · p. {photo.page}</span>
                  <button
                    ref={(node) => {
                      triggerRefs.current[photo.id] = node
                    }}
                    type="button"
                    className="gallery-open-button"
                    aria-label={`Ampliar «${photo.title}»`}
                    onClick={() => openPhoto(photo.id)}
                  >
                    Ampliar
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {activePhoto && (
          <div
            className="gallery-backdrop"
            onClick={(event) => {
              if (event.target === event.currentTarget) closePhoto()
            }}
          >
            <div
              ref={dialogRef}
              className="gallery-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="gallery-dialog-title"
            >
              <div className="gallery-dialog-media">
                <img
                  src={activePhoto.image}
                  width={activePhoto.width}
                  height={activePhoto.height}
                  alt={activePhoto.alt}
                />
              </div>

              <div className="gallery-dialog-body">
                <div className="gallery-dialog-top">
                  <div>
                    <span className="phase-badge">
                      {activePhoto.section}
                      {activePhoto.award ? ` · ${activePhoto.award}` : ''}
                      {activePhoto.historical ? ' · Registro histórico' : ''}
                    </span>
                    <h2 id="gallery-dialog-title">«{activePhoto.title}»</h2>
                    <p className="gallery-dialog-credit">Autoría: {activePhoto.author}</p>
                    <p className="gallery-dialog-unit">{activePhoto.unit}</p>
                  </div>
                  <button
                    ref={closeButtonRef}
                    type="button"
                    className="gallery-dialog-close"
                    onClick={closePhoto}
                  >
                    <X size={17} aria-hidden="true" /> Cerrar
                  </button>
                </div>

                <p className="gallery-dialog-copy">{activePhoto.description}</p>

                <div className="gallery-dialog-details">
                  <span><strong>Ubicación:</strong> {activePhoto.location}</span>
                  <span><strong>Especies:</strong> <em>{activePhoto.speciesSummary}</em></span>
                  <span><strong>Referencia:</strong> Álbum UAM Verde, pág. {activePhoto.page}</span>
                </div>

                <div className="gallery-dialog-actions">
                  <div className="gallery-dialog-nav">
                    <button type="button" onClick={() => stepPhoto(-1)}>
                      <ChevronLeft size={17} aria-hidden="true" /> Anterior
                    </button>
                    <button type="button" onClick={() => stepPhoto(1)}>
                      Siguiente <ChevronRight size={17} aria-hidden="true" />
                    </button>
                  </div>

                  {campusSpecies.filter(species => species.photoId === activePhoto.id).map(species =>
                    <Link key={species.id} to={'/biodiversidad?buscar='+encodeURIComponent(species.scientificName)}>{species.commonName}</Link>)}
                  <a
                    className="button-secondary"
                    href={albumPageUrl(activePhoto.page)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Ver pág. {activePhoto.page} en FlipHTML5 <ExternalLink size={16} aria-hidden="true" />
                    <span className="sr-only"> (abre en otra pestaña)</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        <aside className="gallery-credits nature-glass" aria-labelledby="gallery-credits-title">
          <h2 id="gallery-credits-title">Créditos y origen de las fotografías</h2>
          <p>
            Todas las obras pertenecen a sus respectivos autores y proceden del <strong>Primer Concurso de Fotografía Ambiental de la UAM: Flora y Fauna «Explorando la belleza natural de nuestro campus»</strong> (51 participantes, 54 obras recibidas, publicado en diciembre de 2025 por UAM Verde y la Dirección de Investigación y Extensión Universitaria).
          </p>
          <div className="gallery-credits-actions">
            <Link className="button-primary" to="/biodiversidad">
              <Flower2 size={17} aria-hidden="true" /> Ver catálogo de biodiversidad
            </Link>
            <a className="button-secondary" href={ALBUM_BASE_URL} target="_blank" rel="noopener noreferrer">
              Abrir publicación completa <ExternalLink size={16} aria-hidden="true" />
              <span className="sr-only"> (abre en otra pestaña)</span>
            </a>
          </div>
        </aside>
      </section>
    </div>
  )
}
