# Continuidad de EcoUAM

La implementación y sus resultados están descritos en FASES.md y VERIFICACION.md. Para continuar, ejecutar pnpm install --frozen-lockfile, pnpm test y pnpm build desde la rama personal.

## Pendientes

- Obtener ubicaciones y materiales aceptados por estación, con fecha y fuente.
- Validar la instalación y renovación de la PWA en Android e iOS, y los controles con lectores de pantalla.
- Medir la velocidad de carga con una red móvil real. El precaché bajó de tamaño, mientras que el JavaScript principal sigue en torno a 120 kB gzip.
- Confirmar las características actuales de espacios con registros históricos antes de ampliar filtros y marcadores.
