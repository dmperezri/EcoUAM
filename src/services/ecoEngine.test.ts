import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const sdk = vi.hoisted(() => ({
  generateContent: vi.fn(),
  googleGenAI: vi.fn(),
}))

vi.mock('@google/genai', () => ({
  GoogleGenAI: sdk.googleGenAI.mockImplementation(() => ({
    models: { generateContent: sdk.generateContent },
  })),
}))

import { generarEcoConsejo } from './ecoEngine'

const clima = {
  temperature_2m: 34,
  apparent_temperature: 38,
  relative_humidity_2m: 76,
  wind_speed_10m: 8,
  precipitation_probability: 15,
}

afterEach(() => {
  vi.unstubAllEnvs()
  vi.clearAllMocks()
  vi.restoreAllMocks()
})

beforeEach(() => {
  sdk.googleGenAI.mockImplementation(() => ({
    models: { generateContent: sdk.generateContent },
  }))
})

describe('generarEcoConsejo', () => {
  it('incluye un lugar real del campus en el respaldo local si falta la clave', async () => {
    vi.stubEnv('VITE_GEMINI_API_KEY', '')
    vi.spyOn(Math, 'random').mockReturnValue(0)
    const result = await generarEcoConsejo(clima)

    expect(result.origen).toBe('local')
    expect(result.tema).toBe('campus-green-spaces')
    if (result.origen === 'local') expect(result.motivo).toBe('missing-key')
    expect(result.consejo).toContain('Jaguar Jungle')
    expect(result.consejo.split(/\s+/).length).toBeLessThanOrEqual(30)
    expect(sdk.googleGenAI).not.toHaveBeenCalled()
  })

  it('orienta el respaldo local de lluvia hacia el Ranchón', async () => {
    vi.stubEnv('VITE_GEMINI_API_KEY', '')
    vi.spyOn(Math, 'random').mockReturnValue(0)
    const history = [
      { tema: 'campus-green-spaces', consejo: 'Cuida el sendero.' },
      { tema: 'classroom-energy', consejo: 'Apaga las luces.' },
      { tema: 'hydration-and-waste', consejo: 'Usa un termo.' },
    ] as const

    const result = await generarEcoConsejo({ ...clima, precipitation_probability: 90 }, history)

    expect(result.tema).toBe('rain-and-mosquitoes')
    expect(result.consejo).toContain('Ranchón')
  })

  it('envía el clima y los últimos consejos a un tema que no se repite', async () => {
    vi.stubEnv('VITE_GEMINI_API_KEY', 'test-key')
    vi.spyOn(Math, 'random').mockReturnValue(0)
    sdk.generateContent.mockResolvedValue({ text: 'Lleva tu termo reutilizable, hidrátate y apaga el aire acondicionado al salir del aula.' })
    const history = [
      { tema: 'classroom-energy', consejo: 'Apaga luces y equipos al salir del aula.' },
      { tema: 'hydration-and-waste', consejo: 'Lleva un termo y separa los residuos.' },
      { tema: 'rain-and-mosquitoes', consejo: 'Evita recipientes con agua estancada.' },
    ] as const

    const result = await generarEcoConsejo(clima, history)

    expect(result).toEqual({
      consejo: 'Lleva tu termo reutilizable, hidrátate y apaga el aire acondicionado al salir del aula.',
      tema: 'campus-green-spaces',
      origen: 'gemini',
    })
    expect(sdk.googleGenAI).toHaveBeenCalledWith({ apiKey: 'test-key' })
    expect(sdk.generateContent).toHaveBeenCalledWith(expect.objectContaining({
      model: 'gemini-3.5-flash-lite',
      config: expect.objectContaining({ temperature: 0.9 }),
      contents: expect.stringContaining('Sensación térmica: 38 °C'),
    }))
    const [request] = sdk.generateContent.mock.calls[0] as [{ contents: string }]
    expect(request.contents).toContain('Apaga luces y equipos al salir del aula.')
    expect(request.contents).toContain('Ranchón')
    expect(request.contents).toContain('Plaza Chilamate')
    expect(request.contents).toContain('Pithecellobium dulce')
    expect(request.contents).toContain('Albizia adinocephala')
  })

  it('usa el respaldo local si falla la API', async () => {
    vi.stubEnv('VITE_GEMINI_API_KEY', 'test-key')
    vi.spyOn(Math, 'random').mockReturnValue(0)
    sdk.generateContent.mockRejectedValue(new Error('API no disponible'))

    const result = await generarEcoConsejo(clima)

    expect(result.origen).toBe('local')
    if (result.origen === 'local') expect(result.motivo).toBe('api-error')
    expect(result.consejo).toContain('Jaguar Jungle')
  })

  it('sustituye respuestas que exceden el límite de 30 palabras', async () => {
    vi.stubEnv('VITE_GEMINI_API_KEY', 'test-key')
    sdk.generateContent.mockResolvedValue({ text: Array(31).fill('campus').join(' ') })

    const result = await generarEcoConsejo(clima)

    expect(result.origen).toBe('local')
    if (result.origen === 'local') expect(result.motivo).toBe('invalid-response')
    expect(result.consejo.split(/\s+/).length).toBeLessThanOrEqual(30)
  })
})
