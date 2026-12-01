import { useEffect, useState } from 'react'

const currentFields = ['temperature_2m', 'apparent_temperature', 'relative_humidity_2m', 'wind_speed_10m'] as const
const hourlyFields = ['precipitation_probability'] as const
const dailyFields = ['temperature_2m_max', 'temperature_2m_min', 'precipitation_probability_max'] as const

const forecastUrl = 'https://api.open-meteo.com/v1/forecast?' + new URLSearchParams({
  latitude: '12.13',
  longitude: '-86.25',
  timezone: 'America/Managua',
  temperature_unit: 'celsius',
  wind_speed_unit: 'kmh',
  current: currentFields.join(','),
  hourly: hourlyFields.join(','),
  daily: dailyFields.join(','),
  forecast_days: '3',
})

type ForecastResponse = {
  current: { time: string; temperature_2m: number } &
    Record<Exclude<(typeof currentFields)[number], 'temperature_2m'>, number | null>
  hourly: { time: string[] } & Record<(typeof hourlyFields)[number], (number | null)[]>
  daily: { time: string[] } & Record<(typeof dailyFields)[number], (number | null)[]>
}

export type CurrentWeather = ForecastResponse['current'] & { precipitation_probability: number | null }
export type Forecast = { current: CurrentWeather; daily: ForecastResponse['daily'] }
type ForecastState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; data: Forecast }

const localTimeFormat = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/
const localDateFormat = /^\d{4}-\d{2}-\d{2}$/

function isForecastResponse(value: unknown): value is ForecastResponse {
  if (!value || typeof value !== 'object') return false
  const { current, hourly, daily } = value as Partial<ForecastResponse>
  const validNumber = (number: unknown) => number === null || (typeof number === 'number' && Number.isFinite(number))
  return Boolean(current && typeof current.time === 'string' && localTimeFormat.test(current.time) &&
    currentFields.every((field) => validNumber(current[field])) &&
    typeof current.temperature_2m === 'number' &&
    hourly && Array.isArray(hourly.time) && hourly.time.length > 0 &&
    hourly.time.every((time) => typeof time === 'string' && localTimeFormat.test(time) &&
      Number.isFinite(Date.parse(time))) &&
    hourlyFields.every((field) => Array.isArray(hourly[field]) &&
      hourly[field].length === hourly.time.length && hourly[field].every(validNumber)) &&
    daily && Array.isArray(daily.time) && daily.time.length > 0 &&
    daily.time.every((date) => typeof date === 'string' && localDateFormat.test(date) &&
      Number.isFinite(Date.parse(date))) &&
    dailyFields.every((field) => Array.isArray(daily[field]) &&
      daily[field].length === daily.time.length && daily[field].every(validNumber)))
}

function precipitationAtCurrentTime(hourly: ForecastResponse['hourly'], currentTime: string) {
  let index = -1
  for (let candidate = 0; candidate < hourly.time.length && hourly.time[candidate] <= currentTime; candidate++) {
    index = candidate
  }
  return index < 0 ? null : hourly.precipitation_probability[index]
}

export function useClimaUAM() {
  const [forecast, setForecast] = useState<ForecastState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const request = new AbortController()
    let active = true
    const timeout = window.setTimeout(() => {
      request.abort()
      if (active) setForecast({ status: 'error' })
    }, 9000)

    async function load() {
      try {
        const response = await fetch(forecastUrl, { signal: request.signal })
        if (!response.ok) throw new Error('Pronóstico no disponible')
        const data: unknown = await response.json()
        if (!isForecastResponse(data)) throw new Error('Respuesta incompleta')
        if (active && !request.signal.aborted) {
          setForecast({
            status: 'ready',
            data: {
              current: {
                ...data.current,
                precipitation_probability: precipitationAtCurrentTime(data.hourly, data.current.time),
              },
              daily: data.daily,
            },
          })
        }
      } catch {
        if (active) setForecast({ status: 'error' })
      } finally {
        window.clearTimeout(timeout)
      }
    }

    void load()
    return () => {
      active = false
      window.clearTimeout(timeout)
      request.abort()
    }
  }, [attempt])

  function retry() {
    setForecast({ status: 'loading' })
    setAttempt((value) => value + 1)
  }

  return { forecast, retry }
}
