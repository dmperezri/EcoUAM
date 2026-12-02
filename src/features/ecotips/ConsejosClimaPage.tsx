import { useState } from 'react'
import { adviceOptions } from '../../services/ecoEngine'
import { useClimaUAM } from '../weather/useClimaUAM'

export function AdvicePanel() {
  const { forecast, retry } = useClimaUAM()
  const weather = forecast.status === 'ready' ? forecast.data.current : undefined
  const [index, setIndex] = useState(0)
  const options = adviceOptions(weather)
  const advice = options[index % options.length]
  return <section className="nature-forecast nature-glass">
    <h2>Consejo ecológico para el campus</h2>
    <div aria-live="polite"><strong>{advice.tema}</strong><p>{advice.consejo}</p></div>
    <button className="nature-cta" onClick={() => setIndex(i => i + 1)}>Otro consejo</button>
    {forecast.status === 'ready' && forecast.savedAt && <p>Consulta guardada hace {Math.floor((Date.now() - forecast.savedAt) / 60000)} min.</p>}
    {weather ? <><p>Estimación de Open-Meteo para Managua (caché de hasta 10 minutos) · {weather.time.replace('T',' ')}</p>
      <dl className="eco-weather-readings">{[
        ['Temperatura', weather.temperature_2m, '°C'], ['Sensación', weather.apparent_temperature, '°C'],
        ['Humedad', weather.relative_humidity_2m, '%'], ['Viento', weather.wind_speed_10m, 'km/h'],
        ['Probabilidad de lluvia', weather.precipitation_probability, '%'],
      ].map(([label,value,unit]) => <div key={label}><dt>{label}</dt><dd>{value == null ? 'Sin dato' : value + ' ' + unit}</dd></div>)}</dl></>
      : <p role="status">{forecast.status === 'error' ? <>Pronóstico no disponible. <button onClick={retry}>Reintentar</button></> : 'Consultando el pronóstico…'}</p>}
  </section>
}
