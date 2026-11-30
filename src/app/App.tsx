import { Routes, Route, Link, Navigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { HomePage } from '../features/home/HomePage'
import { Arboretum, CampusMap } from '../features/campus/Campus'
import { BiodiversityPage } from '../features/biodiversity/BiodiversityPage'
import { EcoTipsPage } from '../features/ecotips/EcoTipsPage'
import { GalleryPage } from '../features/gallery/GalleryPage'
import { GamesPage } from '../features/games/GamesPage'
import { WeatherPage } from '../features/weather/WeatherPage'
import { SourcesPage } from '../features/sources/SourcesPage'

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="/mapa" element={<div className="page-container"><CampusMap /></div>} />
        <Route path="/areas-verdes" element={<div className="page-container"><Arboretum /></div>} />
        <Route path="/biodiversidad" element={<BiodiversityPage />} />
        <Route path="/clima" element={<WeatherPage />} />
        <Route path="/ecoconsejos" element={<EcoTipsPage />} />
        <Route path="/galeria" element={<GalleryPage />} />
        <Route path="/minijuegos" element={<GamesPage />} />
        <Route path="/cuestionario" element={<Navigate to="/minijuegos" replace />} />
        <Route path="/fuentes" element={<SourcesPage />} />
        <Route path="*" element={
          <div className="page-container">
            <h1 className="page-title">Página no encontrada</h1>
            <p className="page-description">Esta dirección no forma parte de EcoUAM.</p>
            <Link className="button-primary" to="/">Volver al inicio</Link>
          </div>
        } />
      </Route>
    </Routes>
  )
}
