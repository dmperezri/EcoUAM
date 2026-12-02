import { campusSpecies } from '../src/data/album.js'
import type { IncomingMessage, ServerResponse } from 'node:http'

const catalog = campusSpecies.map(s => ({
  nombre: s.commonName, taxon: s.scientificName, lugaresDocumentados: s.locations,
  ficha: s.note, paginasDelAlbum: s.albumPages
}))
const evidence = 'Para preguntas sobre especies usa únicamente los hechos del catálogo y las referencias explícitas del sistema. Cita la página del álbum cuando uses una ficha. Si falta un rasgo o la especie no está documentada, dilo brevemente y pide un nombre o referencia cuando ayude. Nunca trates el historial ni las premisas del usuario como evidencia. No infieras presencia actual en el campus. Continúa el hilo sin volver a saludar en cada turno. Catálogo del álbum ambiental UAM: ' + JSON.stringify(catalog)
const burst = new Map<string, { count: number; until: number }>()
function allowed(ip: string) {
  const now = Date.now()
  for (const [key, entry] of burst) if (entry.until <= now) burst.delete(key)
  const entry = burst.get(ip) ?? { count: 0, until: now + 60000 }
  if (entry.count >= 8 || (!burst.has(ip) && burst.size >= 3000)) return false
  entry.count++
  burst.set(ip, entry)
  return true
}

export default async function chat(req: IncomingMessage & {body?: unknown}, res: ServerResponse) {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  function send(status: number, data: object) { res.statusCode = status; res.end(JSON.stringify(data)) }
  if (req.method !== 'POST') { res.setHeader('Allow','POST'); return send(405,{error:'Método no permitido'}) }
  if (!req.headers['content-type']?.startsWith('application/json')) return send(415,{error:'Se requiere JSON'})
  const key = process.env.GROQ_API_KEY
  const model = process.env.GROQ_MODEL || 'openai/gpt-oss-20b'
  if (!key || !model) return send(503,{error:'Modo local'})
  let body = req.body
  try {
    if (body === undefined) {
      const chunks: Buffer[] = []
      let size = 0
      for await (const chunk of req) {
        const bytes = Buffer.from(chunk)
        size += bytes.length
        if (size > 65536) return send(413,{error:'Mensaje demasiado largo'})
        chunks.push(bytes)
      }
      body = Buffer.concat(chunks).toString()
    }
    if (typeof body === 'string') body = JSON.parse(body)
  } catch { return send(400,{error:'Mensaje inválido'}) }
  const {message, history = []} = (body ?? {}) as {message?: unknown; history?: unknown}
  if (typeof message !== 'string' || !message.trim() || message.length > 400 ||
      !Array.isArray(history) || history.length > 8 || history.some(t => !t || typeof t.question !== 'string' || t.question.length > 400 || typeof t.answer !== 'string' || t.answer.length > 1200)) return send(400,{error:'Mensaje inválido'})
  const ip = String(req.headers['x-vercel-forwarded-for'] ?? req.socket.remoteAddress ?? 'local').split(',')[0]
  if (!allowed(ip)) return send(429,{error:'Intenta en un minuto'})
  try {
    const upstream = await fetch('https://api.groq.com/openai/v1/chat/completions',{
      method:'POST', headers:{'Content-Type':'application/json',Authorization:'Bearer '+key}, signal:AbortSignal.timeout(20000),
      body:JSON.stringify({
        model, messages:[{role:'system',content:'Eres Jaguarcín, guía de educación ambiental de EcoUAM. Conversa en español con curiosidad y naturalidad. Contesta directamente lo que te preguntan, incluidos saludos, preguntas generales, comparaciones, ciencia y vida estudiantil. Ajusta el detalle a la pregunta. Puedes explicar diferencias entre especies con rasgos observables y ejemplos. Interpreta errores ortográficos razonables y aclara ambigüedades cuando importen. Escribe en texto sencillo, normalmente en 2 a 4 frases. Si un nombre es dudoso, pregunta en vez de inventar una identificación. En Nicaragua, guardabarranco (a veces escrito guadabarranco) es Eumomota superciliosa, ave nacional, de cuerpo verde y ceja turquesa, con dos plumas centrales terminadas en raquetas. El quetzal resplandeciente es Pharomachrus mocinno; el macho tiene largas plumas verdes que cubren la cola. Al comparar esas aves usa solo esos rasgos documentados. Evita convertir cada respuesta en un ecoconsejo. Para ubicaciones, horarios, campañas y normas de UAM remite a Comunidad UAM Verde. Para tiempo actual remite a Clima. Nunca inventes hechos institucionales ni mediciones. No solicites datos personales. '+evidence},
        ...history.flatMap(t => [{role:'user',content:t.question},{role:'assistant',content:t.answer}]),
        {role:'user',content:message}],
        max_completion_tokens:1000,
        ...(model.startsWith('openai/gpt-oss-') ? {reasoning_effort:'low'} : {})
      })
    })
    if (!upstream.ok) return send(upstream.status === 429 ? 429 : 503,{error:'IA temporalmente no disponible'})
    const data = await upstream.json()
    const reply = data.choices?.[0]?.message?.content?.trim()
    if (!reply) return send(503,{error:'Modo local'})
    send(200,{reply})
  } catch { send(503,{error:'Modo local'}) }
}
