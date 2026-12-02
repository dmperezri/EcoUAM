import { expect, it } from 'vitest'
import { adviceOptions } from './ecoEngine'

const weather = { time: '2026-11-24T13:00', temperature_2m: 29, apparent_temperature: 30, wind_speed_10m: 10, relative_humidity_2m: 70, precipitation_probability: 20 }
it('funciona sin red ni pronóstico', () => expect(adviceOptions().length).toBeGreaterThan(1))
it('prioriza lluvia', () => expect(adviceOptions({...weather, precipitation_probability: 80})[0].consejo).toContain('sombrilla'))
it('prioriza sombra cuando hace calor', () => expect(adviceOptions({...weather, apparent_temperature: 35})[0].consejo).toContain('sombra'))
it('mantiene la recomendación al repetir condiciones', () => expect(adviceOptions(weather)).toEqual(adviceOptions(weather)))
it('mantiene consejos breves', () => expect(adviceOptions().every(item => item.consejo.split(' ').length <= 30)).toBe(true))
