import { useEffect, useRef, useState } from 'react'
import { Send } from 'lucide-react'
import './jaguar-chat.css'

const topics = [
  {question:'¿Cómo separo mis residuos?', match:/resid|recicl|botella|cart[oó]n|basura|pl[aá]stic/, reply:'Separa los envases vacíos del papel limpio y seco. En Reciclaje puedes buscar cada material y consultar cómo prepararlo.'},
  {question:'¿Cómo ahorro datos?', match:/dato|web|digital|internet|video|v[ií]deo/, reply:'Desactiva la reproducción automática y elige una resolución menor cuando veas videos. Así transfieres menos datos.'},
  {question:'¿Cómo cuido la fauna?', match:/fauna|animal|ave|especie/, reply:'Observa a los animales desde el sendero, mantén distancia y deja que encuentren su propio alimento.'},
  {question:'¿Cómo ahorro energía?', match:/energ|luz|equipo/, reply:'Si eres la última persona en salir del aula, apaga las luces y los equipos que ya nadie usa.'}
]
type Turn = { question:string; answer:string; local:boolean }
export function JaguarChat() {
  const [turns,setTurns] = useState<Turn[]>(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem('ecouam:chat:v1') ?? '[]')
      return Array.isArray(saved) ? saved.filter(t => t && typeof t.question === 'string' && typeof t.answer === 'string' && typeof t.local === 'boolean').slice(-12) : []
    } catch { return [] }
  })
  useEffect(() => {
    try { sessionStorage.setItem('ecouam:chat:v1', JSON.stringify(turns)) } catch { /* La conversación sigue disponible en memoria. */ }
  }, [turns])
  const [draft,setDraft] = useState('')
  const [pending,setPending] = useState('')
  const active = useRef<AbortController | null>(null)
  const log = useRef<HTMLDivElement>(null)
  useEffect(()=>()=>{active.current?.abort(); active.current=null},[])
  useEffect(()=>{if (log.current) log.current.scrollTop=log.current.scrollHeight},[pending,turns])
  async function ask(input:string) {
    const message=input.trim()
    if (!message || active.current) return
    const controller=new AbortController()
    active.current=controller
    setPending(message)
    setDraft('')
    const history = turns.slice(-8).map(({question,answer}) => ({question,answer:answer.slice(0,1200)}))
    let answer=topics.find(topic=>topic.match.test(message.toLowerCase()))?.reply ??
      'No pude consultar la IA para responder esa pregunta. Puedes volver a enviarla en un momento.'
    let local=true
    const timer=window.setTimeout(()=>controller.abort(),22000)
    try {
      const response=await fetch('/api/jaguarcin',{method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,
        body:JSON.stringify({message,history})})
      if(response.status===429) answer='Hay varias consultas en curso. Vuelve a enviarme tu pregunta en un minuto.'
      if(response.ok) {
        const data=await response.json()
        if(typeof data.reply==='string' && data.reply.trim()) {answer=data.reply; local=false}
      }
    } catch { /* La guía local sigue disponible. */ }
    finally { window.clearTimeout(timer) }
    if(active.current!==controller) return
    active.current=null
    setTurns(items=>[...items.slice(-11),{question:message,answer,local}])
    setPending('')
  }
  return <section className="jaguar-chat" aria-labelledby="jaguar-title">
    <header><img src="/games/jaguarcin-pixel.png" alt="" width="76" height="76"/><div><h2 id="jaguar-title">Pregunta a Jaguarcín</h2><p>¿Qué te da curiosidad hoy?</p></div></header>
    {!turns.length && !pending && <div className="chat-topics">{topics.slice(0,3).map(topic=><button key={topic.question} onClick={()=>void ask(topic.question)}>{topic.question}</button>)}</div>}
    <div ref={log} className="chat-log" role="log" aria-label="Conversación con Jaguarcín" aria-live="polite">
      {turns.map((turn,index)=><div key={index}><p className="chat-question">{turn.question}</p><p className="chat-answer"><small>{turn.local?'Jaguarcín · guía local':'Jaguarcín · IA'}</small>{turn.answer}</p></div>)}
      {pending && <><p className="chat-question">{pending}</p><p>Jaguarcín está pensando…</p></>}
    </div>
    <form onSubmit={event=>{event.preventDefault();void ask(draft)}}>
      <input value={draft} onChange={event=>setDraft(event.target.value)} maxLength={400} aria-label="Tu pregunta" placeholder="Escribe tu pregunta…" autoComplete="off"/>
      <button disabled={!!pending || !draft.trim()} aria-label="Enviar pregunta"><Send size={20}/></button>
    </form>
    {turns.length > 0 && <button type="button" disabled={!!pending} onClick={() => setTurns([])}>Borrar conversación</button>}
    <small>Las preguntas se procesan con Groq cuando está disponible. Evita incluir datos personales.</small>
  </section>
}
