import type { CurrentWeather } from '../features/weather/useClimaUAM'

export function adviceOptions(weather?: CurrentWeather) {
  const general = [
    { tema: 'Hidratación y manejo de residuos', consejo: 'Lleva un termo reutilizable durante tu jornada.' },
    { tema: 'Ahorro de energía en aulas', consejo: 'Al salir, apaga las luces y los equipos que ya nadie esté utilizando.' },
    { tema: 'Sombra y áreas verdes del campus', consejo: 'Recorre los senderos y deja las plantas en su lugar.' },
  ]
  if ((weather?.precipitation_probability ?? 0) >= 60)
    return [{ tema: 'Prevención ante lluvia y zancudos', consejo: 'Lleva una sombrilla y evita dejar recipientes con agua acumulada.' }, ...general]
  if (weather && (weather.apparent_temperature ?? weather.temperature_2m) >= 32)
    return [{ tema: 'Sombra y áreas verdes del campus', consejo: 'Busca sombra para tus descansos y lleva agua en tu termo.' }, ...general]
  return general
}
