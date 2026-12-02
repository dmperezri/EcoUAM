# Verificación del 1 de diciembre de 2026

Base a95a50e, rama feature/dannia-mejoras. Windows, Node 26.14.0 y pnpm 11.25.0.

- Instalación con lockfile congelado correcta.
- Vitest ejecutó 28 pruebas en dos archivos. Pasaron las 28 sin configurar NODE_OPTIONS. Node emite un aviso experimental sobre su almacenamiento nativo.
- TypeScript y Vite compilaron. JavaScript principal de 368,94 kB (119,82 kB gzip). Workbox generó 14 entradas de precaché y 425,03 KiB frente a 10.716,23 KiB anteriores.
- pnpm audit --prod devolvió cero vulnerabilidades conocidas.
- La búsqueda de identificadores de Gemini y patrones de claves Google y PEM en fuente cliente y build terminó sin coincidencias.
- Edge emulado abrió doce rutas en 360, 390, 768, 1024 y 1440 px. Las 60 combinaciones mostraron su encabezado principal sin desbordamiento horizontal del documento.
- Con el service worker activo y la red deshabilitada, funcionaron el cambio de ecoconsejo y la búsqueda de cartón en Reciclaje.
- Las pruebas de interfaz cubren navegación por teclado, filtros, persistencia y migración de hábitos, recuperación del pronóstico y minijuegos.

Quedan pendientes la instalación en dispositivos físicos, la actualización entre dos versiones desplegadas y una revisión con lector de pantalla.
