import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bird, Check, Droplets, Flower2, Gamepad2, Lightbulb, Recycle, RotateCcw, Trees } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import './ecotips.css'

type TipCategory = 'Residuos' | 'Agua y energía' | 'Áreas verdes' | 'Fauna silvestre'

type EcoTip = {
  id: string
  category: TipCategory
  icon: LucideIcon
  title: string
  action: string
  context: string
}

const STORAGE_KEY = 'ecouam:habitos:v1'

const categories: readonly ('Todas' | TipCategory)[] = [
  'Todas',
  'Residuos',
  'Agua y energía',
  'Áreas verdes',
  'Fauna silvestre',
]

const tips: readonly EcoTip[] = [
  {
    id: 'termo-reutilizable',
    category: 'Residuos',
    icon: Recycle,
    title: 'Lleva tu termo o botella reutilizable',
    action: 'Recarga agua durante tu jornada académica para reducir el descarte diario de botellas plásticas de un solo uso.',
    context: 'En aulas, cafeterías y áreas deportivas',
  },
  {
    id: 'residuos-limpios',
    category: 'Residuos',
    icon: Recycle,
    title: 'Vacía y seca envases antes de reciclar',
    action: 'Un envase con restos de bebida o comida contamina el papel y el plástico limpio del contenedor de reciclables.',
    context: 'Estaciones de separación del campus',
  },
  {
    id: 'organicos-separados',
    category: 'Residuos',
    icon: Recycle,
    title: 'Distingue orgánicos de no aprovechables',
    action: 'Deposita cáscaras de fruta y hojas en orgánicos; servilletas usadas o empaques metalizados van en no aprovechables.',
    context: 'Plazas, comedores y Jaguar Jungle',
  },
  {
    id: 'grifos-cerrados',
    category: 'Agua y energía',
    icon: Droplets,
    title: 'Cierra bien llaves y reporta goteos',
    action: 'Verifica que el grifo quede completamente cerrado al lavarte las manos y avisa a mantenimiento si detectas fugas.',
    context: 'Servicios sanitarios y bebederos',
  },
  {
    id: 'luz-aulas',
    category: 'Agua y energía',
    icon: Lightbulb,
    title: 'Aprovecha la luz natural y apaga equipos',
    action: 'Si eres la última persona en salir de un aula o sala de estudio, apaga luces y desconecta cargadores sin uso.',
    context: 'Edificios académicos y salas de estudio',
  },
  {
    id: 'sombra-natural',
    category: 'Agua y energía',
    icon: Trees,
    title: 'Estudia en espacios ventilados bajo sombra',
    action: 'El arbolado de chilamates, genízaros y robles reduce varios grados la sensación térmica sin consumo eléctrico.',
    context: 'Jaguar Jungle, Plaza Central y Bahía UAM',
  },
  {
    id: 'respetar-senderos',
    category: 'Áreas verdes',
    icon: Trees,
    title: 'Camina sobre los senderos señalizados',
    action: 'Mantenerse en los andenes evita compactar las raíces superficiales y protege los brotes jóvenes del sotobosque.',
    context: 'Sendero Ecológico y Arboretum UAM',
  },
  {
    id: 'cuidar-rotulos',
    category: 'Áreas verdes',
    icon: Flower2,
    title: 'Conserva flores, ramas y rótulos botánicos',
    action: 'Las flores alimentan abejas nativas como el chicopipe y las placas permiten identificar el inventario forestal.',
    context: 'Arboretum UAM y jardines entre edificios',
  },
  {
    id: 'cero-colillas-suelo',
    category: 'Áreas verdes',
    icon: Trees,
    title: 'Deja cada mesa y jardinera limpia',
    action: 'Envolturas pequeñas, tapones o restos de plástico tardan años en degradarse y llegan con la lluvia al drenaje.',
    context: 'Bancas, jardines y canchas',
  },
  {
    id: 'no-alimentar-fauna',
    category: 'Fauna silvestre',
    icon: Bird,
    title: 'No des comida procesada a la fauna',
    action: 'El pan, las frituras y los restos dulces alteran la dieta natural de aves, ardillas, garrobos y gatos del recinto.',
    context: 'Todo el campus universitario',
  },
  {
    id: 'distancia-nidos',
    category: 'Fauna silvestre',
    icon: Bird,
    title: 'Observa nidos y perchas a distancia',
    action: 'Tórtolas aliblancas y guardabarrancos crían pichones cerca de edificios y taludes; fotografíalos sin usar flash ni ruido.',
    context: 'Edificios A, B, O, P y Sendero Ecológico',
  },
  {
    id: 'respetar-insectos',
    category: 'Fauna silvestre',
    icon: Flower2,
    title: 'Respeta polinizadores e insectos del suelo',
    action: 'Abejas sin aguijón, libélulas y zompopos cumplen funciones clave de polinización, control biológico y aireación del suelo.',
    context: 'Jardines de recepción y Jaguar Center',
  },
] as const

const dailyHabits = [
  { id: 'termo', label: 'Traje mi termo reutilizable hoy' },
  { id: 'separacion', label: 'Separé mis residuos en el contenedor correcto' },
  { id: 'sendero', label: 'Respeté los senderos y jardines sin cortar plantas' },
  { id: 'fauna', label: 'Observé la fauna del campus sin molestarla ni alimentarla' },
  { id: 'agua', label: 'Cerré bien las llaves de agua tras usarlas' },
  { id: 'energia', label: 'Desconecté cargadores o apagué luces innecesarias' },
] as const

const validHabitIds = new Set<string>(dailyHabits.map((habit) => habit.id))

function loadSavedHabits(): string[] {
  try {
    const today = new Date().toLocaleDateString('en-CA')
    const daily = window.localStorage.getItem('ecouam:habitos:v2')
    if (daily) {
      const entry = JSON.parse(daily)
      return entry.day === today && Array.isArray(entry.ids) ? entry.ids.filter((id: string) => validHabitIds.has(id)) : []
    }
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    const ids = parsed.filter((item): item is string => typeof item === 'string' && validHabitIds.has(item))
    saveHabits(ids)
    return ids
  } catch {
    return []
  }
}

function saveHabits(ids: string[]): void {
  try {
    window.localStorage.setItem('ecouam:habitos:v2', JSON.stringify({ day: new Date().toLocaleDateString('en-CA'), ids }))
  } catch {
    // Almacenamiento restringido o modo privado: el estado en memoria sigue operativo.
  }
}

export function HabitosPage() {
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | TipCategory>('Todas')
  const [completed, setCompleted] = useState<string[]>(loadSavedHabits)

  const visibleTips = selectedCategory === 'Todas'
    ? tips
    : tips.filter((tip) => tip.category === selectedCategory)

  useEffect(() => {
    const nextDay = new Date()
    nextDay.setHours(24, 0, 0, 0)
    const timer = window.setTimeout(() => setCompleted(loadSavedHabits()), nextDay.getTime() - Date.now())
    const refresh = () => setCompleted(loadSavedHabits())
    window.addEventListener('focus', refresh)
    return () => { window.clearTimeout(timer); window.removeEventListener('focus', refresh) }
  }, [completed])

  function toggleHabit(id: string) {
    const next = completed.includes(id)
      ? completed.filter((item) => item !== id)
      : [...completed, id]
    setCompleted(next)
    saveHabits(next)
  }

  function resetHabits() {
    setCompleted([])
    saveHabits([])
  }

  return (
    <div>
      <section className="campus-section">

        <div className="ecotips-filters" role="group" aria-label="Filtrar ecoconsejos por tema">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={selectedCategory === category}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="ecotips-grid">
          {visibleTips.map((tip) => {
            const Icon = tip.icon
            return (
              <article key={tip.id} className="ecotip-card nature-glass">
                <div className="ecotip-top">
                  <span className="ecotip-icon" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <span className="ecotip-tag">{tip.category}</span>
                </div>
                <h2>{tip.title}</h2>
                <p>{tip.action}</p>
                <span className="ecotip-place">{tip.context}</span>
              </article>
            )
          })}
        </div>

        <section className="ecotips-checklist nature-glass" aria-labelledby="habits-title">
          <div className="ecotips-checklist-header">
            <h2 id="habits-title">Hábitos verdes en tu jornada</h2>
            <span className="ecotips-progress" role="status" aria-live="polite">
              {completed.length}/{dailyHabits.length} hábitos marcados
            </span>
          </div>
          <p>Marca las acciones que pusiste en práctica hoy durante tu estancia en la universidad.</p>

          <ul className="ecotips-habit-list">
            {dailyHabits.map((habit) => {
              const checked = completed.includes(habit.id)
              return (
                <li key={habit.id}>
                  <button
                    type="button"
                    className="ecotips-habit-button"
                    aria-pressed={checked}
                    onClick={() => toggleHabit(habit.id)}
                  >
                    <span className="ecotips-check-box" aria-hidden="true">
                      <Check size={15} strokeWidth={3} />
                    </span>
                    <span>{habit.label}</span>
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="ecotips-checklist-actions">
            <button type="button" className="ecotips-reset" onClick={resetHabits}>
              <RotateCcw size={16} aria-hidden="true" /> Reiniciar lista
            </button>
            <Link className="button-secondary" to="/reciclaje">Buscar un residuo</Link>
            <Link className="button-primary" to="/minijuegos">
              <Gamepad2 size={17} aria-hidden="true" /> Practicar en minijuegos
            </Link>
            <Link className="button-secondary" to="/biodiversidad">
              <Flower2 size={17} aria-hidden="true" /> Conocer especies
            </Link>
          </div>
        </section>
      </section>
    </div>
  )
}
