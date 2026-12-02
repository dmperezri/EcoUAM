import { Users } from 'lucide-react'
import { NatureSectionHeader } from '../../components/NatureSectionHeader'
import { NaturePhoto } from '../../components/NaturePhoto'
import { sources } from '../../data/sources'
export function Community() {
  return <article className="page-container nature-page"><NatureSectionHeader title="Comunidad UAM Verde" description="Consulta las iniciativas ambientales y las oportunidades de participación directamente con la universidad." icon={Users} artwork={<NaturePhoto photo="jaguar-jungle" />} />
    <section className="source-card"><h2>Participar desde el campus</h2><p>El Club Ambiental reúne a estudiantes en proyectos y voluntariados. La Brigada Ambiental integra también a docentes, colaboradores y voluntarios.</p></section>
    <section className="source-card"><h2>Reciclaje y educación</h2><p>La feria UAM Sí Recicla y la campaña EcoResiduos figuran entre las iniciativas documentadas por la universidad. Consulta la convocatoria vigente antes de llevar materiales.</p></section>
    <section className="source-card"><h2>Biodiversidad y conservación</h2><p>Nidos Verdes documenta el diseño de cajas nido. UAM Verde reúne también jornadas de reforestación y soluciones basadas en la naturaleza para proteger polinizadores.</p></section>
    <section className="source-card"><h2>Investigación ambiental</h2><p>El Instituto Verde vincula carreras e investigación ambiental y energética. La estación Copérnico aporta mediciones meteorológicas del campus.</p></section>
    {sources.slice(0,2).map(source => <section className="nature-forecast nature-glass" key={source.url}><h2>{source.title}</h2><p>{source.note}</p><a className="nature-cta" href={source.url}>Consultar canal oficial</a></section>)}
  </article>
}
