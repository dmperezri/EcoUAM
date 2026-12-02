import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { App } from './App'
import { levels } from '../features/games/platformLevels'
beforeEach(() => { vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null); window.localStorage.clear() })
afterEach(() => vi.restoreAllMocks())
const setup = (path = '/') => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
describe('Navegación de EcoUAM', () => {
 it('incluye las doce secciones y una portada sin datos inventados', async () => { setup(); expect(screen.queryByRole('navigation', {name:'Navegación principal'})).toBeNull(); await userEvent.click(screen.getByRole('button', {name:'Abrir menú'})); const nav = screen.getByRole('navigation', { name: 'Navegación principal' }); expect(within(nav).getAllByRole('link')).toHaveLength(12); expect(screen.getByRole('heading', {level:1})).toHaveTextContent('Conoce y cuida'); expect(screen.getByRole('link', { name: 'Explorar el campus' })).toBeVisible() })
 it('abre el menú, navega y lo cierra', async () => { const user = userEvent.setup(); setup(); await user.click(screen.getByRole('button', {name:'Abrir menú'})); expect(screen.getByRole('button', {name:'Cerrar menú'})).toHaveAttribute('aria-expanded','true'); await user.click(within(screen.getByRole('navigation', {name: 'Navegación principal'})).getByRole('link', {name:'Mapa del campus'})); expect(screen.getByRole('heading', {level:1})).toHaveTextContent('Mapa del campus'); expect(screen.getByRole('button', {name:'Abrir menú'})).toHaveAttribute('aria-expanded','false'); await user.click(within(screen.getByRole('list')).getByRole('button', {name:'Estación meteorológica'})); expect(screen.getByText(/Junto al edificio Copérnico/)).toBeVisible() })
 it('cierra el menú con Escape y devuelve el foco', async () => { const user=userEvent.setup();setup();await user.click(screen.getByRole('button',{name:'Abrir menú'}));await user.keyboard('{Escape}');expect(screen.getByRole('button',{name:'Abrir menú'})).toHaveFocus() })
 it('filtra especies en Biodiversidad, maneja búsquedas vacías y enlaza a la ficha en Galería', async () => {
  const user = userEvent.setup()
  setup('/biodiversidad')
  expect(screen.getByRole('heading', { level: 1, name: 'Biodiversidad' })).toBeVisible()
  expect(screen.getByText('Mostrando 24 de 24 especies documentadas en el campus.')).toBeVisible()
  await user.click(screen.getByRole('button', { name: /Fauna \(9\)/ }))
  expect(screen.getByText('Mostrando 9 de 24 especies documentadas en el campus.')).toBeVisible()
  const search = screen.getByLabelText('Buscar especie o ubicación')
  await user.type(search, 'especie-inexistente')
  expect(screen.getByText(/No se encontraron especies/)).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Mostrar todas' }))
  await user.type(screen.getByLabelText('Buscar especie o ubicación'), 'Eumomota')
  expect(screen.getByRole('heading', { name: /Guardabarranco/ })).toBeVisible()
  await user.click(screen.getByRole('link', { name: 'Ver ficha' }))
  expect(screen.getByRole('dialog')).toBeVisible()
  expect(within(screen.getByRole('dialog')).getByRole('heading', { name: /Ala de Nicaragua/ })).toBeVisible()
 })
 it('filtra Ecoconsejos y guarda hábitos marcados en la jornada', async () => {
  const user = userEvent.setup()
  setup('/ecoconsejos')
  expect(screen.getByRole('heading', { level: 1, name: 'Ecoconsejos' })).toBeVisible()
  await user.click(screen.getByText('Mis hábitos y guía por temas'))
  await user.click(screen.getByRole('button', { name: 'Fauna silvestre' }))
  expect(screen.getByRole('heading', { name: 'No des comida procesada a la fauna' })).toBeVisible()
  expect(screen.getByText('0/6 hábitos marcados')).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Traje mi termo reutilizable hoy' }))
  expect(screen.getByText('1/6 hábitos marcados')).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Reiniciar lista' }))
  expect(screen.getByText('0/6 hábitos marcados')).toBeVisible()
 })
 it('filtra obras premiadas en Galería y controla el visor con teclado', async () => {
  const user = userEvent.setup()
  setup('/galeria')
  expect(screen.getByRole('heading', { level: 1, name: 'Galería ambiental' })).toBeVisible()
  expect(screen.getByText('21 fotografías en vista')).toBeVisible()
  await user.click(screen.getByRole('button', { name: /Premiadas \(3\)/ }))
  expect(screen.getByText('3 fotografías en vista')).toBeVisible()
  const trigger = screen.getByRole('button', { name: 'Ampliar «Pájaro en vuelo»' })
  await user.click(trigger)
  const dialog = screen.getByRole('dialog')
  expect(within(dialog).getByRole('heading', { name: '«Pájaro en vuelo»' })).toBeVisible()
  await user.keyboard('{ArrowRight}')
  expect(within(screen.getByRole('dialog')).getByRole('heading', { name: '«Flower Steps»' })).toBeVisible()
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
 })
 it('expone las tres fuentes y el carácter independiente', () => { setup('/fuentes'); expect(screen.getAllByRole('link',{name:/Consultar fuente/})).toHaveLength(3);expect(screen.getByText(/No representa una aplicación oficial/)).toBeVisible() })
 it('maneja direcciones inexistentes', () => { setup('/no-existe');expect(screen.getByRole('heading',{level:1})).toHaveTextContent('Página no encontrada') })
})


it('muestra las fichas desde el mapa y distingue la foto histórica de Plaza Chilamate', async () => {
  const user = userEvent.setup()
  setup('/mapa')
  await user.click(screen.getByRole('link', { name: 'Ver arboretum y fichas' }))
  expect(screen.getAllByRole('article')).toHaveLength(4)
  const plaza = screen.getByRole('heading', { name: 'Plaza Chilamate' }).closest('article')!
  expect(within(plaza).getByText('Foto histórica')).toBeVisible()
  expect(within(plaza).getByText(/se renovó la plaza/)).toBeVisible()
})
it('enlaza el boletín oficial y selecciona Copérnico desde Clima', async () => {
  const user = userEvent.setup()
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Sin conexión'))
  setup('/clima')
  expect(screen.getByRole('link', { name: 'Consultar boletín oficial' })).toHaveAttribute('href', 'https://www.uam.edu.ni/boletin-meteorologico-uam/')
  await user.click(screen.getByRole('link', { name: 'Ubicar la estación en el mapa' }))
  expect(screen.getByRole('heading', { name: 'Mapa del campus' })).toBeVisible()
  expect(within(screen.getByRole('list')).getByRole('button', { name: 'Estación meteorológica' })).toHaveAttribute('aria-pressed', 'true')
})
it('clasifica residuos con Jaguarcín y permite reiniciar', async () => {
  const user = userEvent.setup()
  setup('/minijuegos')
  await user.click(screen.getByRole('button', { name: 'Separa los residuos' }))
  expect(screen.getByRole('img', { name: /Jaguarcín/ })).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Orgánicos' }))
  expect(screen.getByRole('status')).toHaveTextContent('Prueba con otro contenedor')
  expect(screen.getByText('0/6 clasificados')).toBeVisible()
  for (const bin of ['Reciclables', 'Orgánicos', 'No aprovechables', 'Reciclables', 'Orgánicos', 'No aprovechables']) {
    await user.click(screen.getByRole('button', { name: bin }))
  }
  expect(screen.getByRole('status')).toHaveTextContent('¡Misión cumplida!')
  await user.click(screen.getByRole('button', { name: 'Reiniciar juego' }))
  expect(screen.getByText('0/6 clasificados')).toBeVisible()
})

it('redirige el cuestionario a los minijuegos y permite encontrar las parejas', async () => {
  const user = userEvent.setup()
  setup('/cuestionario')
  const memory = await screen.findByRole('button', { name: 'Memoria verde' })
  const random = vi.spyOn(Math, 'random').mockReturnValue(0.999)
  try {
    await user.click(memory)
  } finally {
    random.mockRestore()
  }
  await user.click(screen.getByRole('button', { name: 'Voltear carta 1' }))
  await user.click(screen.getByRole('button', { name: 'Voltear carta 3' }))
  expect(screen.getByRole('status')).toHaveTextContent('no forman pareja')
  await user.click(screen.getByRole('button', { name: 'Cerrar la llave' }))
  for (let i = 2; i <= 8; i++) {
    await user.click(screen.getByRole('button', { name: 'Voltear carta ' + i }))
  }
  expect(screen.getByText('4/4 parejas')).toBeVisible()
  expect(screen.getByRole('status')).toHaveTextContent('¡Encontraste todas las parejas!')
})


it('prepara el nivel de plataformas y enfoca los controles al jugar', async () => {
  const user = userEvent.setup()
  setup('/minijuegos')
  expect(screen.getByRole('heading', { name: 'Jaguarcín y el sendero verde' })).toBeVisible()
  await user.click(screen.getByRole('button', { name: /^Jugar$/ }))
  expect(screen.getByLabelText('Área de juego de plataformas')).toHaveFocus()
  expect(screen.getByRole('button', { name: 'Saltar' })).toBeEnabled()
  expect(screen.getByText('Vidas 3/3')).toBeVisible()
  expect(screen.getByRole('status')).toHaveTextContent('fruta mágica')
  expect(screen.getByRole('button', { name: 'Reiniciar nivel' })).toBeVisible()
})





it('alterna los cuadros de carrera al moverse y recupera la pose fija al parar', () => {
  const drawImage = vi.fn()
  const noop = () => {}
  const context = new Proxy({
    drawImage,
    createLinearGradient: () => ({ addColorStop: noop }),
  }, { get: (target, key) => Reflect.get(target, key) ?? noop })
  vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(context as unknown as CanvasRenderingContext2D)
  vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true)
  vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(1254)
  let frame: FrameRequestCallback = noop
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { frame = callback; return 1 })
  vi.stubGlobal('cancelAnimationFrame', noop)
  try {
    const view = setup('/minijuegos')
    fireEvent.click(screen.getByRole('button', { name: /^Jugar$/ }))
    const stage = screen.getByLabelText('Área de juego de plataformas')
    fireEvent.keyDown(stage, { key: 'ArrowRight' })
    act(() => { for (let i = 1; i <= 15; i++) frame(i * 16) })
    const samples = drawImage.mock.calls.filter((args) => args.length === 9)
    expect(new Set(samples.map((args) => args[1] + ',' + args[2])).size).toBeGreaterThanOrEqual(3)
    fireEvent.keyUp(stage, { key: 'ArrowRight' })
    act(() => { for (let i = 16; i <= 45; i++) frame(i * 16) })
    expect(drawImage.mock.lastCall?.length).toBe(5)
    view.unmount()
  } finally {
    vi.unstubAllGlobals()
  }
})

it('recupera el pronóstico y mantiene disponible el boletín cuando falla la API', async () => {
  const payload = {
    current: { time: '2026-11-24T13:45', temperature_2m: 29, apparent_temperature: 31, relative_humidity_2m: 65, wind_speed_10m: 12 },
    hourly: { time: ['2026-11-24T13:00', '2026-11-24T14:00'], precipitation_probability: [45, 70] },
    daily: {
      time: ['2026-11-24', '2026-11-25', '2026-11-26'],
      temperature_2m_max: [31, 30, 29],
      temperature_2m_min: [22, 21, 22],
      precipitation_probability_max: [10, 20, 80],
    },
  }
  vi.spyOn(globalThis, 'fetch')
    .mockRejectedValueOnce(new Error('Sin conexión'))
    .mockResolvedValue(new Response(JSON.stringify(payload)))
  const user = userEvent.setup()
  setup('/clima')
  expect(await screen.findByText(/no está disponible por el momento/)).toBeVisible()
  expect(screen.getByRole('link', { name: 'Consultar boletín oficial' })).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(await screen.findByRole('heading', { name: 'Pronóstico de tres días' })).toBeVisible()
  expect(screen.getByText('29 °C', { exact: true })).toBeVisible()
  expect(screen.getByText('Prob. de lluvia')).toBeVisible()
  expect(screen.getByText('45 %')).toBeVisible()
  expect(screen.getByText(/Prob\. de lluvia 80 %/)).toBeVisible()
})

it('usa en Ecoconsejos los datos actuales compartidos del clima', async () => {
  const payload = {
    current: { time: '2026-11-24T13:45', temperature_2m: 29, apparent_temperature: 31, relative_humidity_2m: 65, wind_speed_10m: 12 },
    hourly: { time: ['2026-11-24T13:00', '2026-11-24T14:00'], precipitation_probability: [45, 70] },
    daily: {
      time: ['2026-11-24', '2026-11-25', '2026-11-26'],
      temperature_2m_max: [31, 30, 29],
      temperature_2m_min: [22, 21, 22],
      precipitation_probability_max: [10, 20, 80],
    },
  }
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify(payload)))
  setup('/ecoconsejos')
  await userEvent.click(screen.getByText('Consejos según el clima'))
  expect(await screen.findByRole('heading', { name: 'Consejo ecológico para el campus' })).toBeVisible()
  expect(await screen.findByText('29 °C')).toBeVisible()
  expect(screen.getByText('31 °C')).toBeVisible()
  expect(screen.getByText('65 %')).toBeVisible()
  expect(screen.getByText('12 km/h')).toBeVisible()
  expect(screen.getByText('45 %')).toBeVisible()
  expect(await screen.findByText(/Sombra y áreas verdes del campus|Ahorro de energía en aulas|Hidratación y manejo de residuos|Prevención ante lluvia y zancudos/)).toBeVisible()
  expect(screen.getByRole('button', { name: 'Otro consejo' })).toBeEnabled()
})

it('avanza por los cuatro niveles y reinicia la aventura desde la meta final', () => {
  const noop = () => {}
  const context = new Proxy({}, { get: () => noop }) as unknown as CanvasRenderingContext2D
  vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(context)
  let frame: FrameRequestCallback = noop
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { frame = callback; return 1 })
  vi.stubGlobal('cancelAnimationFrame', noop)
  const original = levels.map(({ finish }) => finish)
  levels.forEach((level) => { level.finish = 66 })
  try {
    const view = setup('/minijuegos')
    const stage = screen.getByLabelText('Área de juego de plataformas')
    let now = 0
    fireEvent.click(screen.getByRole('button', { name: /^Jugar$/ }))
    for (const [index, scene] of ['Día', 'Atardecer', 'Noche', 'Amanecer'].entries()) {
      expect(screen.getByText(new RegExp('Nivel ' + (index + 1) + '/4.*' + scene))).toBeVisible()
      expect(screen.getByText('Vidas 3/3')).toBeVisible()
      fireEvent.keyDown(stage, { key: 'ArrowRight' })
      act(() => { for (let step = 0; step < 12; step++) frame(now += 16) })
      if (index < 3) fireEvent.click(screen.getByRole('button', { name: 'Siguiente nivel' }))
    }
    expect(screen.getByText('¡Recorrido completo!')).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'Jugar otra vez' }))
    expect(screen.getByText(/Nivel 1\/4.*Día/)).toBeVisible()
    view.unmount()
  } finally {
    levels.forEach((level, index) => { level.finish = original[index] })
    vi.unstubAllGlobals()
  }
})
it('agarra la liana desde tierra y permite cruzar con solo una pulsación de la flecha arriba', () => {
  const noop = () => {}
  const context = new Proxy({}, { get: () => noop }) as unknown as CanvasRenderingContext2D
  vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(context)
  let frame: FrameRequestCallback = noop
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { frame = callback; return 1 })
  vi.stubGlobal('cancelAnimationFrame', noop)
  const original = levels[0].vine
  levels[0].vine = { x: 230, y: 12, length: 269, entry: 125, landing: 330 }
  try {
    const view = setup('/minijuegos')
    fireEvent.click(screen.getByRole('button', { name: /^Jugar$/ }))
    const stage = screen.getByLabelText('Área de juego de plataformas')
    fireEvent.keyDown(stage, { key: 'ArrowUp' })
    act(() => { frame(16); frame(32) })
    expect(screen.getByRole('status')).toHaveTextContent('¡Te agarraste!')
    fireEvent.keyUp(stage, { key: 'ArrowUp' })
    act(() => { for (let i = 3; i <= 120; i++) frame(i * 16) })
    expect(screen.getByRole('status')).toHaveTextContent('¡Cruzaste el barranco con la liana!')
    expect(screen.getByText('Vidas 3/3')).toBeVisible()
    view.unmount()
  } finally {
    levels[0].vine = original
    vi.unstubAllGlobals()
  }
})

it('busca residuos y muestra la ausencia de estaciones verificadas', async () => {
  const user = userEvent.setup()
  setup('/reciclaje')
  const search = await screen.findByRole('searchbox')
  await user.type(search, 'bateria')
  expect(screen.getByRole('heading', { name: 'Pilas' })).toBeVisible()
  await user.type(search, 'xyz')
  expect(screen.getByText(/Sin resultados. Prueba/)).toBeVisible()
  expect(screen.getByText(/pendiente de verificación institucional/)).toBeVisible()
})
it('conserva un reto declarado al volver al pasaporte', async () => {
  const user = userEvent.setup()
  const view = setup('/pasaporte')
  await user.click((await screen.findAllByRole('button', { name: 'Marcar como realizado' }))[0])
  view.unmount()
  setup('/pasaporte')
  expect(await screen.findByText(/1 de 7 retos/)).toBeVisible()
})
it('consulta la comunidad y sus fuentes', async () => {
  setup('/comunidad')
  expect(await screen.findByRole('heading', {name:'Comunidad UAM Verde'})).toBeVisible()
  expect(screen.getAllByRole('link', {name:'Consultar canal oficial'})).toHaveLength(2)
})
it('ofrece consejos locales cuando falla el pronóstico', async () => {
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Offline'))
  setup('/ecoconsejos')
  await userEvent.click(screen.getByText('Consejos según el clima'))
  expect(await screen.findByText(/Pronóstico no disponible/)).toBeVisible()
  expect(screen.getByRole('button', {name:'Otro consejo'})).toBeEnabled()
})

it('conserva las marcas antiguas y abre una nueva jornada', async () => {
  localStorage.setItem('ecouam:habitos:v1', JSON.stringify(['termo']))
  const view = setup('/ecoconsejos')
  const migrated = JSON.parse(localStorage.getItem('ecouam:habitos:v2')!)
  expect(migrated.ids).toEqual(['termo'])
  expect(migrated.day).toBe(new Date().toLocaleDateString('en-CA'))
  view.unmount()
  localStorage.setItem('ecouam:habitos:v2', JSON.stringify({...migrated, day:'2000-01-01'}))
  setup('/ecoconsejos')
  await userEvent.click(screen.getByText('Mis hábitos y guía por temas'))
  expect(screen.getByText('0/6 hábitos marcados')).toBeVisible()
})

it('conversa con Jaguarcín y ofrece una respuesta local si falla la API', async () => {
  const request = vi.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(new Response(JSON.stringify({reply:'Prueba llevar tu termo.'})))
    .mockRejectedValueOnce(new Error('Sin conexión'))
  setup('/ecoconsejos')
  await userEvent.click(screen.getByRole('button', {name:'¿Cómo separo mis residuos?'}))
  expect(await screen.findByText('Prueba llevar tu termo.')).toBeVisible()
  await userEvent.type(screen.getByRole('textbox', {name:'Tu pregunta'}),'¿Y para ahorrar datos?{Enter}')
  expect(await screen.findByText(/Desactiva la reproducción automática/)).toBeVisible()
  expect(request.mock.calls[1][1]?.body).toContain('Prueba llevar tu termo.')
})

it('recuerda varios turnos al volver y permite borrar la conversación', async () => {
  sessionStorage.clear()
  const user = userEvent.setup()
  const request = vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
    new Response(JSON.stringify({reply:'Respuesta de prueba'})))
  const view = setup('/ecoconsejos')
  for (const question of ['Primera pregunta','Segunda pregunta']) {
    await user.type(screen.getByRole('textbox', {name:'Tu pregunta'}), question+'{Enter}')
    await screen.findByRole('button', {name:'Borrar conversación'})
  }
  view.unmount()
  setup('/ecoconsejos')
  expect(screen.getByText('Primera pregunta')).toBeVisible()
  await user.type(screen.getByRole('textbox', {name:'Tu pregunta'}), '¿Y la primera?{Enter}')
  const body = JSON.parse(String(request.mock.calls.at(-1)?.[1]?.body))
  expect(body.history.map((turn: {question:string}) => turn.question)).toEqual(['Primera pregunta','Segunda pregunta'])
  await user.click(screen.getByRole('button', {name:'Borrar conversación'}))
  expect(sessionStorage.getItem('ecouam:chat:v1')).toBe('[]')
})
