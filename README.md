# EcoUAM — Conoce y cuida nuestros espacios verdes

PWA educativa independiente para la comunidad de la Universidad Americana en Managua. Integra exploración del campus, biodiversidad, galería fotográfica, clima, ecoconsejos, reciclaje, pasaporte personal, tres minijuegos y canales institucionales.

## Desarrollo local

Validado en Windows con Node 26.14.0 y pnpm 11.25.0. Desde la raíz del repositorio:

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm test
pnpm build
pnpm preview
```

## Arquitectura y mantenimiento

React, TypeScript, React Router, Vite, Tailwind CSS, Lucide y Vite PWA. El enrutador está en `src/app/App.tsx`, la navegación en `src/components/Layout.tsx` y el catálogo en `src/data/modules.ts`. Las funcionalidades residen en `src/features`.

- **Espacios y especies.** Actualiza `src/data/greenAreas.ts` y `src/data/album.ts` con registro documental, autoría, página del álbum y fecha o carácter histórico. Comprueba los enlaces entre catálogo, mapa y galería.
- **Estaciones.** Añade registros confirmados a `src/data/stations.ts` con ubicación, materiales aceptados, fecha y fuente. El buscador de residuos brinda orientación educativa general.
- **Clima.** El hook compartido consulta Open-Meteo para Managua y reutiliza una consulta válida durante diez minutos. El boletín universitario contiene las mediciones institucionales.
- **Progreso.** Pasaporte y hábitos usan almacenamiento local versionado. Al abrir Hábitos se trasladan las marcas antiguas a la jornada de migración. La aplicación carece de información sobre la fecha original.
- **PWA.** El service worker precarga la interfaz y conserva imágenes locales bajo demanda. Los enlaces externos requieren red. Para publicar en Vercel utiliza el preset Vite, `pnpm build` y la carpeta `dist`. Las reescrituras de `vercel.json` permiten abrir rutas internas directamente.
- **Revisión.** Antes de integrar cambios, ejecuta la suite, compilación y auditoría de dependencias. Revisa las doce rutas en dispositivos estrechos y amplios.

## Fuentes y créditos

Consulta las autorías en cada ficha y en la galería. El catálogo usa el álbum ambiental y conserva la distinción entre registros históricos y actuales. La iconografía de interfaz procede de Lucide (ISC).

- https://www.uam.edu.ni/uam-verde-principal/
- https://www.uam.edu.ni/boletin-meteorologico-uam/
- https://online.fliphtml5.com/ffseqs/wznf/#p=1

## Chat de Jaguarcín

La ruta `/ecoconsejos` permite enviar una pregunta breve o elegir un tema. El navegador consulta `POST /api/jaguarcin`. El servidor envía la pregunta y hasta ocho intercambios anteriores a Groq. La pestaña conserva los últimos doce intercambios al navegar o recargar. «Borrar conversación» reinicia el historial. Jaguarcín recibe las fichas del álbum como referencia para preguntas sobre especies.

Para activar la respuesta de IA, define `GROQ_API_KEY` y, opcionalmente, `GROQ_MODEL` en `.env.local` para pnpm dev o en las variables de entorno de Vercel. Reinicia el servidor tras configurarlas. Usa variables privadas de servidor. El servicio limita la longitud, el tiempo de espera y las peticiones por IP e instancia. Configura también las cuotas del proyecto en el proveedor antes de publicarlo.

Si falta configuración, falla la red o se agota el tiempo, Jaguarcín responde con la guía local. La vista previa estática usa esa guía. La prueba del chat simula el proveedor y comprueba también el respaldo local.
