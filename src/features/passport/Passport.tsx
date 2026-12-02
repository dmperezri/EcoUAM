import { Award } from 'lucide-react'
import { NatureSectionHeader } from '../../components/NatureSectionHeader'
import { NaturePhoto } from '../../components/NaturePhoto'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { readProgress, recordChallenge, resetProgress } from './progress'
const challenges = [['clasificar','Completar el juego de clasificación'],['explorar','Consultar un área verde'],['especie','Abrir el catálogo de especies'],['consejo','Consultar un ecoconsejo'],['termo','Llevar una botella reutilizable'],['sendero','Respetar los senderos'],['accion','Participar en una acción ambiental']]
const destinations: Record<string,string> = { clasificar: '/minijuegos', explorar: '/areas-verdes', especie: '/biodiversidad', consejo: '/ecoconsejos' }
export function Passport() {
  const [entries,setEntries] = useState(readProgress)
  const [error,setError] = useState('')
  function update(action:()=>void) {
    try { action(); setEntries(readProgress()); setError('') } catch { setError('El dispositivo no pudo guardar el progreso.') }
  }
  const count = challenges.filter(([id])=>entries[id]).length
  return <article className="page-container nature-page"><NatureSectionHeader title="Pasaporte verde" description="Tu historial de aprendizaje en este dispositivo." icon={Award} artwork={<NaturePhoto photo="sendero" />} />
    <p role="status">{count} de {challenges.length} retos · {count ? 'Insignia Primer paso' : 'Completa un reto para obtener tu primera insignia.'}</p>
    <progress value={count} max={challenges.length} aria-label="Retos completados"/>
    {challenges.map(([id,title])=><section className="source-card" key={id}><h2>{title}</h2><p>{destinations[id] ? 'Actividad registrada en la aplicación' : 'Acción declarada por ti'}</p>{entries[id] ? <time dateTime={entries[id]}>{new Date(entries[id]).toLocaleDateString('es-NI')}</time> : destinations[id] ? <Link to={destinations[id]}>Abrir actividad</Link> : <button className="button-secondary" onClick={()=>update(()=>recordChallenge(id))}>Marcar como realizado</button>}</section>)}
    {error && <p role="alert">{error}</p>}
    <button className="button-secondary" disabled={!count} onClick={()=>{if(window.confirm('¿Reiniciar los retos y el historial de este dispositivo?')) update(resetProgress)}}>Reiniciar progreso</button>
  </article>
}
