import { recordChallenge } from '../features/passport/progress'
import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { modules } from '../data/modules'
import { Brand } from './Brand'


const navGroups = [
  { label: 'Campus', paths: ['/', '/mapa', '/areas-verdes', '/biodiversidad', '/galeria'] },
  { label: 'Tu jornada', paths: ['/clima', '/ecoconsejos', '/reciclaje'] },
  { label: 'Aprende y participa', paths: ['/minijuegos', '/pasaporte', '/comunidad', '/fuentes'] },
]
export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const menuButton = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)
  const main = useRef<HTMLElement>(null)
  const previousPath = useRef(location.pathname)
  useEffect(() => {
    const achievements: Record<string,string> = { '/areas-verdes': 'explorar', '/biodiversidad': 'especie', '/ecoconsejos': 'consejo' }
    const achievement = achievements[location.pathname]
    if (achievement) {
      try { recordChallenge(achievement) } catch { /* La navegación funciona con almacenamiento restringido. */ }
    }
    setMenuOpen(false)
    if (previousPath.current !== location.pathname) {
      main.current?.focus()
      window.scrollTo({ top: 0, behavior: 'instant' })
      previousPath.current = location.pathname
    }
    const current = modules.find(m => m.path === location.pathname)
    document.title = `${current?.label ?? 'Página no encontrada'} · EcoUAM`
  }, [location.pathname])
  useEffect(() => {
    if (!menuOpen) return
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') { setMenuOpen(false); menuButton.current?.focus() } }
    document.addEventListener('keydown', close)
    const outside = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => {
      document.removeEventListener('keydown', close)
      document.removeEventListener('pointerdown', outside)
    }
  }, [menuOpen])
  return <div className="app-shell">
    <a href="#contenido" className="skip-link">Saltar al contenido</a>
    <header ref={header} className="site-header" onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false)
    }}>
      <div className="site-header-inner">
        <NavLink to="/" aria-label="EcoUAM, inicio" onClick={() => setMenuOpen(false)}><Brand /></NavLink>
        <button ref={menuButton} type="button" className="site-menu-toggle"
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={menuOpen}
          aria-controls="navegacion" onClick={() => setMenuOpen(open => !open)}>
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />} Menú
        </button>
        <nav hidden={!menuOpen} id="navegacion" className="site-menu-panel" aria-label="Navegación principal">
          {navGroups.map(group => <div key={group.label}>
            <p className="nav-group-label">{group.label}</p>
            {modules.filter(module => group.paths.includes(module.path)).map(({ path, label, icon: Icon }) =>
              <NavLink key={path} to={path} end={path === '/'} onClick={() => {
                setMenuOpen(false)
                main.current?.focus()
              }} className={({ isActive }) => `nav-item ${isActive ? 'is-active' : ''}`}>
                <Icon size={19} aria-hidden="true" />{label}
              </NavLink>)}
          </div>)}
        </nav>
      </div>
    </header>
    <div className="main-column nature-shell">
      <main id="contenido" ref={main} tabIndex={-1}><Outlet /></main>
      <footer><span>EcoUAM · Conoce y cuida nuestros espacios verdes.</span><span>Proyecto académico independiente. No es una aplicación oficial de la UAM.</span></footer>
    </div>
  </div>
}
