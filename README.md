# EcoUAM — Conoce y cuida nuestros espacios verdes

Proyecto académico independiente para la UAM, Managua, Nicaragua. **Fase 1: base del proyecto.** No es una aplicación oficial de la universidad.

## Ejecutar

Requiere Node.js 22.12 o superior. Si usas la versión oficial de Node.js para Windows, Corepack viene incluido y selecciona la versión de pnpm indicada en `package.json`.

Abre PowerShell en la carpeta del proyecto y ejecuta:

```powershell
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

La primera instalación requiere conexión a Internet. Para las siguientes ejecuciones puedes abrir **Iniciar-EcoUAM.cmd**: el ayudante usa pnpm o Corepack y, si aún faltan las dependencias, las instala antes de iniciar. También puedes ejecutar `corepack pnpm test`, `corepack pnpm build` y `corepack pnpm preview`. El servidor permanece abierto mientras la terminal siga ejecutándose.

## Alcance de esta entrega

- React + TypeScript + Vite, Tailwind CSS y Lucide React.
- Navegación responsive con nueve rutas, menú móvil, Escape, foco al navegar y enlace para saltar al contenido.
- Clima en la UAM consulta Open-Meteo para Managua; Ecoconsejos reutiliza esas condiciones actuales para mostrar recomendaciones contextuales. No son mediciones de una estación del campus.
- Ecoconsejos puede generar sugerencias con Gemini. Configura `VITE_GEMINI_API_KEY` en `.env`; sin clave o ante un error usa recomendaciones locales.
- Las demás páginas pendientes se indican en la navegación y no simulan funcionalidades ni datos.
- Fuentes iniciales y avisos sobre datos pendientes.
- Manifest PWA en español, iconos locales, service worker y aviso de nueva versión.
- Sin autenticación, base de datos ni analítica.

## Carpetas

- `src/app`: rutas y pruebas de navegación.
- `src/components`: estructura compartida, marca y avisos PWA.
- `src/features`: inicio, clima, ecoconsejos, fuentes y módulos pendientes.
- `src/data`: catálogo de módulos y fuentes; sin datos institucionales simulados.
- `src/styles`: Tailwind, colores y estilos responsive.
- `src/test`: configuración de pruebas.
- `public`: iconos y favicon.
- `scripts`: ayudante local de ejecución.
- `docs`: alcance y verificación por fases.

Los módulos reales se incorporarán como carpetas independientes dentro de `src/features`, cuando comience su fase. No se añaden carpetas vacías ni implementaciones ficticias.

## PWA inicial

Se genera en producción con `pnpm build`; usa `pnpm preview` para comprobarla en localhost. Cachea la interfaz local y permite resolver las rutas a index.html. No se cachean fuentes institucionales ni mediciones remotas. La estrategia completa de uso sin conexión, instalación y pruebas en dispositivos corresponde a la fase 8. No se promete disponibilidad de contenido aún no desarrollado. En producción necesita HTTPS.

## GitHub y Vercel

Repositorio: https://github.com/dmperezri/EcoUAM

Incluye `.gitignore`, lockfile y `vercel.json`. Vercel detectará Vite; salida `dist`, compilación `pnpm build`. Las rutas internas tienen fallback a index.html. La clave Gemini es opcional; al definir `VITE_GEMINI_API_KEY`, Vite la incluye en el bundle público. No uses una clave sensible en el cliente ni la subas al repositorio; para producción, llama a Gemini desde un backend protegido. El despliegue público queda para la fase 10.

## Fuentes

- https://www.uam.edu.ni/uam-verde-principal/
- https://www.uam.edu.ni/boletin-meteorologico-uam/
- https://online.fliphtml5.com/ffseqs/wznf/#p=1

Las dos páginas UAM se consultaron el 24/11/2026. El contenido de FlipHTML5 queda pendiente de revisión. No se reproducen fotografías, datos meteorológicos, especies, mapas ni logotipos oficiales. Los iconos vegetales son ilustrativos y los de interfaz proceden de Lucide (ISC).

Referencias técnicas: [Vite](https://vite.dev/guide/), [Tailwind con Vite](https://tailwindcss.com/docs/installation/using-vite), [Vite PWA](https://vite-pwa-org.netlify.app/guide/).
