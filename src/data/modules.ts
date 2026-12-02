import { Recycle, Award, Users, House, Map, Trees, Flower2, CloudSun, Lightbulb, Images, Gamepad2, BookOpen } from 'lucide-react'
export const modules = [
  { path: '/', label: 'Inicio', icon: House, description: 'El punto de partida para conocer EcoUAM.' },
  { path: '/mapa', label: 'Mapa del campus', icon: Map, description: 'Explora el campus a partir de un mapa real y puntos de referencia.' },
  { path: '/areas-verdes', label: 'Áreas verdes', icon: Trees, description: 'Conoce los espacios verdes y su valor para la comunidad.' },
  { path: '/biodiversidad', label: 'Biodiversidad', icon: Flower2, description: 'Descubre la flora y fauna verificadas en nuestro entorno universitario.' },
  { path: '/clima', label: 'Clima en la UAM', icon: CloudSun, description: 'Acércate a la información meteorológica de la universidad.' },
  { path: '/ecoconsejos', label: 'Ecoconsejos', icon: Lightbulb, description: 'Pequeñas acciones cotidianas para cuidar nuestros espacios compartidos.' },
  { path: '/galeria', label: 'Galería ambiental', icon: Images, description: 'Una mirada fotográfica a los espacios y la naturaleza del campus.' },
  { path: '/minijuegos', label: 'Minijuegos ambientales', icon: Gamepad2, description: 'Juega con Jaguarcín y aprende a cuidar el campus.' },
  { path: '/fuentes', label: 'Fuentes y créditos', icon: BookOpen, description: 'Consulta las referencias y conoce el alcance del proyecto.' },
  { path: '/reciclaje', label: 'Reciclaje', icon: Recycle, description: 'Consulta cómo clasificar un residuo.' },
  { path: '/pasaporte', label: 'Pasaporte verde', icon: Award, description: 'Consulta tus retos y progreso.' },
  { path: '/comunidad', label: 'Comunidad UAM Verde', icon: Users, description: 'Encuentra los canales institucionales.' },
] as const
export type Module = (typeof modules)[number]
