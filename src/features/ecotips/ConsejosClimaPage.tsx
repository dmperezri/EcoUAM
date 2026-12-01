import { CloudRain, Droplets, Leaf, Lightbulb, Thermometer, Wind } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ecoAdviceThemes, generarEcoConsejo, type EcoAdviceHistoryItem, type EcoAdviceResult } from '../../services/ecoEngine'
import { useClimaUAM } from '../weather/useClimaUAM'

const numberFormat = new Intl.NumberFormat('es-NI', { maximumFractionDigits: 1 })

function format(value: number | null, unit: string) {
  return value === null ? 'Sin datos' : numberFormat.format(value) + ' ' + unit
}

function fallbackMessage(result: Extract<EcoAdviceResult, { origen: 'local' }>) {
  if (result.motivo === 'missing-key') return 'Consejo local: configura la clave de Gemini para activar los consejos generados por IA.'
  if (result.motivo === 'invalid-response') return 'Gemini no devolvió un consejo válido; se muestra una recomendación local.'
  return 'Gemini no está disponible; se muestra una recomendación local.'
}

export function EcotipsPage() {
  const { forecast, retry } = useClimaUAM()
  const [consejo, setConsejo] = useState<EcoAdviceResult | null>(null)
  const [loadingAdvice, setLoadingAdvice] = useState(false)
  const requestId = useRef(0)
  const adviceHistory = useRef<EcoAdviceHistoryItem[]>([])

  const generateAdvice = useCallback(async (clima: Parameters<typeof generarEcoConsejo>[0]) => {
    const currentRequestId = ++requestId.current
    setLoadingAdvice(true)
    try {
      const result = await generarEcoConsejo(clima, adviceHistory.current)
      if (requestId.current === currentRequestId) {
        adviceHistory.current = [{ tema: result.tema, consejo: result.consejo }, ...adviceHistory.current].slice(0, 3)
        setConsejo(result)
      }
    } finally {
      if (requestId.current === currentRequestId) setLoadingAdvice(false)
    }
  }, [])

  useEffect(() => {
    if (forecast.status !== 'ready') return
    void generateAdvice(forecast.data.current)
    return () => { requestId.current += 1 }
  }, [forecast, generateAdvice])

  return (
    <div className="page-container nature-page">
      <div className="section-eyebrow"><Lightbulb size={17} aria-hidden="true" /> IDEAS PARA CUIDAR EL CAMPUS</div>
      <h2 className="page-title">Consejos según el clima</h2>
      <p className="page-description">Recomendaciones sencillas para cuidar los espacios verdes, orientadas por el clima actual de Managua.</p>

      <section className="nature-forecast nature-glass" aria-labelledby="eco-weather-title">
        <h2 id="eco-weather-title">Clima actual en Managua</h2>
        {forecast.status === 'loading' && <p role="status">Consultando las condiciones actuales…</p>}
        {forecast.status === 'error' && (
          <div className="nature-weather-status">
            <p role="status">No se pudieron consultar los datos del clima.</p>
            <button type="button" className="nature-cta" onClick={retry}>Reintentar</button>
          </div>
        )}
        {forecast.status === 'ready' && (
          <>
            <p className="eco-weather-time">
              <time dateTime={forecast.data.current.time}>{forecast.data.current.time.replace('T', ' ')}</time> · hora de Managua
            </p>
            <dl className="eco-weather-readings">
              <div><dt><Thermometer size={17} aria-hidden="true" /> Temperatura</dt><dd>{format(forecast.data.current.temperature_2m, '°C')}</dd></div>
              <div><dt><Thermometer size={17} aria-hidden="true" /> Sensación térmica</dt><dd>{format(forecast.data.current.apparent_temperature, '°C')}</dd></div>
              <div><dt><Droplets size={17} aria-hidden="true" /> Humedad</dt><dd>{format(forecast.data.current.relative_humidity_2m, '%')}</dd></div>
              <div><dt><Wind size={17} aria-hidden="true" /> Viento</dt><dd>{format(forecast.data.current.wind_speed_10m, 'km/h')}</dd></div>
              <div><dt><CloudRain size={17} aria-hidden="true" /> Prob. de lluvia</dt><dd>{format(forecast.data.current.precipitation_probability, '%')}</dd></div>
            </dl>
            <div className="eco-advice" aria-busy={loadingAdvice}>
              <h3><Leaf size={18} aria-hidden="true" /> Consejo ecológico para el campus</h3>
              {loadingAdvice && <p role="status">Generando consejo…</p>}
              {consejo && (
                <>
                  <p className="eco-advice-theme">{ecoAdviceThemes.find((theme) => theme.id === consejo.tema)?.label}</p>
                  <p aria-live="polite">{consejo.consejo}</p>
                  {consejo.origen === 'local' && <p className="eco-advice-source">{fallbackMessage(consejo)}</p>}
                </>
              )}
              <button type="button" className="nature-cta" disabled={loadingAdvice} onClick={() => {
                void generateAdvice(forecast.data.current)
              }}>{loadingAdvice ? 'Generando consejo…' : 'Otro consejo al azar'}</button>
            </div>
          </>
        )}
        <p className="nature-source"><a href="https://open-meteo.com/">Estimaciones meteorológicas de Open-Meteo</a>. Corresponden a Managua y no a mediciones de una estación del campus.</p>
      </section>
    </div>
  )
}
