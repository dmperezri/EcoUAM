import { JaguarChat } from './JaguarChat'
import { HabitosPage } from './HabitosPage'
import { AdvicePanel } from './ConsejosClimaPage'
import { useState } from 'react'

export function EcoTipsPage() {
  const [weatherOpened, setWeatherOpened] = useState(false)
  return <div className="page-container nature-page chat-page">
    <h1>Ecoconsejos</h1>
    <JaguarChat />
    <details><summary>Mis hábitos y guía por temas</summary><HabitosPage /></details>
    <details onToggle={event => { if (event.currentTarget.open) setWeatherOpened(true) }}>
      <summary>Consejos según el clima</summary>{weatherOpened && <AdvicePanel />}
    </details>
  </div>
}
