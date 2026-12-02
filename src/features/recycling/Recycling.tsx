import { Recycle } from 'lucide-react'
import { NatureSectionHeader } from '../../components/NatureSectionHeader'
import { NaturePhoto } from '../../components/NaturePhoto'
import { stations } from '../../data/stations'
import { useState } from 'react'
import { Link } from 'react-router-dom'
const materials = [
  ['Botella plástica', 'plástico PET envase', 'Vacía el envase y consulta qué plásticos acepta el punto de entrega.'],
  ['Papel y cartón', 'hojas caja periódico', 'Separa el papel y cartón secos del material con grasa o comida.'],
  ['Lata', 'aluminio metal conserva', 'Vacía el contenido y evita manipular bordes cortantes.'],
  ['Vidrio', 'botella frasco cristal', 'Separa los envases y consulta cómo entregar piezas rotas.'],
  ['Restos de comida', 'orgánico cáscara alimentos', 'Separa los restos de alimentos de los envases. Consulta si hay recolección orgánica.'],
  ['Pilas', 'batería baterías', 'Guárdalas separadas para una entrega especializada. Evita abrirlas.'],
  ['Residuos electrónicos', 'cable teléfono computadora cargador', 'Consulta un gestor especializado antes de entregar el equipo.'],
]
const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
export function Recycling() {
  const [query,setQuery] = useState('')
  const results = materials.filter(([name, aliases]) => normalize(name+' '+aliases).includes(normalize(query)))
  return <article className="page-container nature-page"><NatureSectionHeader title="Reciclaje" description="Guía educativa de clasificación. La aceptación depende de cada punto de entrega." icon={Recycle} artwork={<NaturePhoto photo="arboretum" />} />
    <label>Buscar un residuo <input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Botella, cartón, pilas…" /></label>
    <p role="status">{results.length ? results.length+' grupos de residuos' : 'Sin resultados. Prueba otro nombre.'}</p>
    {results.map(([name,,advice])=><section className="source-card" key={name}><h2>{name}</h2><p>{advice}</p></section>)}
    <h2>Estaciones del campus</h2> {stations.length === 0 ? <p>El catálogo está pendiente de verificación institucional.</p> : stations.map(station => <article key={station.id} className="source-card">
      <h3>{station.name}</h3><p>{station.location} · {station.accepts.join(', ')}</p>
      {station.photo && <img loading="lazy" src={station.photo} alt={station.name} />}
      {station.mapPoint && <Link to={'/mapa?punto='+encodeURIComponent(station.mapPoint)}>Ver en el mapa</Link>}
      <a href={station.source}>Fuente · {station.verifiedOn}</a>
    </article>)}
    <div className="nature-more"><Link to="/comunidad">Consultar UAM Verde</Link><Link to="/mapa">Mapa del campus</Link><Link to="/minijuegos">Practicar clasificación</Link><Link to="/ecoconsejos">Hábitos verdes</Link></div>
  </article>
}
