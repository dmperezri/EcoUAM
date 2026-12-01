import type { CurrentWeather } from '../features/weather/useClimaUAM'

export type ClimaConsejo = Pick<
  CurrentWeather,
  'temperature_2m' | 'apparent_temperature' | 'relative_humidity_2m' | 'wind_speed_10m' | 'precipitation_probability'
>

export const ecoAdviceThemes = [
  { id: 'campus-green-spaces', label: 'Sombra y áreas verdes del campus' },
  { id: 'classroom-energy', label: 'Ahorro de energía en aulas' },
  { id: 'hydration-and-waste', label: 'Hidratación y manejo de residuos' },
  { id: 'rain-and-mosquitoes', label: 'Prevención ante lluvia y zancudos' },
] as const

export type EcoAdviceTheme = (typeof ecoAdviceThemes)[number]['id']
export type EcoAdviceHistoryItem = { tema: EcoAdviceTheme; consejo: string }
export type EcoAdviceFallbackReason = 'missing-key' | 'api-error' | 'invalid-response'

export type EcoAdviceResult =
  | (EcoAdviceHistoryItem & { origen: 'gemini' })
  | (EcoAdviceHistoryItem & { origen: 'local'; motivo: EcoAdviceFallbackReason })

const model = 'gemini-3.5-flash-lite'

const localAdviceByTheme: Record<EcoAdviceTheme, readonly string[]> = {
  'campus-green-spaces': [
    'En horas calurosas, busca sombra entre los árboles de Jaguar Jungle y cuida la vegetación.',
    'Camina por el Sendero Ecológico bajo el dosel y respeta el michigüiste registrado allí.',
    'En el Arboretum UAM, mantente en los senderos y protege el gavinalcillo documentado.',
    'Cuida las plantas nuevas de Plaza Chilamate: el chilamate de la foto histórica cayó.',
    'Desde Plaza Central, toma los senderos arbolados y evita pisar las áreas en regeneración.',
  ],
  'classroom-energy': [
    'En las aulas, ajusta el aire acondicionado con moderación y apágalo al salir.',
    'Aprovecha la ventilación natural del aula cuando el clima esté fresco.',
    'Al salir del aula, apaga luces y equipos que ya no se utilicen.',
  ],
  'hydration-and-waste': [
    'Lleva un termo reutilizable a clases, hidrátate y separa tus residuos en el campus.',
    'Rellena tu termo durante la jornada y evita vasos desechables en las áreas comunes.',
    'Tras comer en el Ranchón, separa los residuos y deja limpia la zona compartida.',
  ],
  'rain-and-mosquitoes': [
    'Si llueve, lleva capote y busca resguardo en el Ranchón sin bloquear los tragantes.',
    'Con lluvia, usa sombrilla y evita dejar recipientes con agua estancada en el campus.',
    'Después de la lluvia, reporta agua estancada cerca de aulas para prevenir zancudos.',
    'En días lluviosos, camina con cuidado por el Sendero Ecológico y no arrojes basura.',
  ],
}

function chooseTheme(history: readonly EcoAdviceHistoryItem[]): (typeof ecoAdviceThemes)[number] {
  const recentThemes = new Set(history.slice(0, 3).map((item) => item.tema))
  const availableThemes = ecoAdviceThemes.filter((theme) => !recentThemes.has(theme.id))
  const choices = availableThemes.length > 0 ? availableThemes : ecoAdviceThemes
  return choices[Math.floor(Math.random() * choices.length)] ?? ecoAdviceThemes[0]
}

function localAdvice(theme: EcoAdviceTheme, climate: ClimaConsejo): string {
  const options = localAdviceByTheme[theme]
  const randomIndex = Math.floor(Math.random() * options.length)
  const randomAdvice = options[randomIndex] ?? options[0]
  const feelsLike = climate.apparent_temperature ?? climate.temperature_2m

  if (theme === 'campus-green-spaces' && climate.precipitation_probability !== null && climate.precipitation_probability >= 60) {
    return 'Con lluvia, camina con cuidado por el Sendero Ecológico y protege las plantas del campus.'
  }
  if (theme === 'campus-green-spaces' && feelsLike >= 32) {
    return 'Con calor, busca sombra entre los árboles de Jaguar Jungle y cuida la vegetación.'
  }
  if (theme === 'classroom-energy' && feelsLike >= 32) {
    return 'En días calurosos, regula el aire acondicionado del aula y apágalo al salir.'
  }
  if (theme === 'classroom-energy' && feelsLike <= 25) {
    return 'Si refresca, ventila naturalmente las aulas y evita encender el aire acondicionado.'
  }
  if (theme === 'hydration-and-waste' && feelsLike >= 32) {
    return 'Con calor, lleva tu termo reutilizable a clases y separa los residuos en el campus.'
  }
  if (theme === 'rain-and-mosquitoes' && climate.precipitation_probability !== null && climate.precipitation_probability < 40) {
    return 'Aunque no se espera mucha lluvia, evita dejar recipientes con agua estancada en el campus.'
  }
  return randomAdvice
}

function formatValue(value: number | null, unit: string): string {
  return value === null ? 'sin dato' : `${value} ${unit}`
}

function useLocalFallback(
  clima: ClimaConsejo,
  tema: EcoAdviceTheme,
  motivo: EcoAdviceFallbackReason,
): EcoAdviceResult {
  return { consejo: localAdvice(tema, clima), tema, origen: 'local', motivo }
}

export async function generarEcoConsejo(
  clima: ClimaConsejo,
  historial: readonly EcoAdviceHistoryItem[] = [],
): Promise<EcoAdviceResult> {
  const theme = chooseTheme(historial)
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim()
  if (!apiKey) return useLocalFallback(clima, theme.id, 'missing-key')

  const recentAdvice = historial.slice(0, 3).map(({ tema, consejo }, index) =>
    `${index + 1}. Tema: ${ecoAdviceThemes.find((item) => item.id === tema)?.label ?? tema}. Consejo: ${consejo}`,
  )

  const prompt = [
    'Genera un consejo ecológico práctico, breve y en español (máximo 30 palabras).',
    'Debe enfocarse exclusivamente en la vida diaria dentro del campus universitario.',
    `Tema asignado para este consejo: ${theme.label}. Cíñete a ese tema y al clima actual.`,
    'Lugares verificados: Jaguar Jungle tiene mesas bajo árboles y una foto identifica chilamate o matapalo (Ficus crocata); el Sendero Ecológico es arbolado y registra espino de playa o michigüiste (Pithecellobium dulce).',
    'El Arboretum UAM incluye tres áreas y registra gavinalcillo (Albizia adinocephala), también llamado chiquirín o mamasquillo.',
    'La Plaza Chilamate fue renovada y tiene plantas nuevas; el chilamate de la fotografía histórica se cayó, así que no afirmes que aún da sombra.',
    'El mapa también identifica el Ranchón, Plaza Central, Entrada principal y la Estación meteorológica junto al edificio Copérnico.',
    'En lluvia, se puede recomendar llevar sombrilla o capote, buscar resguardo en el Ranchón y mantener libres los tragantes.',
    'No inventes otros árboles, lugares ni condiciones, y no des consejos para el hogar o fuera del campus.',
    `Últimos consejos generados:\n${recentAdvice.length ? recentAdvice.join('\n') : 'Ninguno todavía.'}`,
    'No repitas ni parafrasees esos consejos; evita también sus temas e ideas similares. Propón una acción distinta.',
    `Temperatura: ${formatValue(clima.temperature_2m, '°C')}.`,
    `Sensación térmica: ${formatValue(clima.apparent_temperature, '°C')}.`,
    `Humedad: ${formatValue(clima.relative_humidity_2m, '%')}.`,
    `Viento: ${formatValue(clima.wind_speed_10m, 'km/h')}.`,
    `Probabilidad de lluvia: ${formatValue(clima.precipitation_probability, '%')}.`,
    'Devuelve únicamente el consejo, sin título ni comillas.',
  ].join('\n')

  try {
    const { GoogleGenAI } = await import('@google/genai')
    const ai = new GoogleGenAI({ apiKey })
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: { temperature: 0.9, maxOutputTokens: 80 },
    })
    const consejo = response.text?.trim().replace(/\s+/g, ' ')
    const wordCount = consejo ? consejo.split(' ').length : 0
    if (!consejo || wordCount > 30) return useLocalFallback(clima, theme.id, 'invalid-response')
    return { consejo, tema: theme.id, origen: 'gemini' }
  } catch {
    return useLocalFallback(clima, theme.id, 'api-error')
  }
}
