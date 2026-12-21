# Evitar dependencias de red en `next build` (`next/font/google`)

## Problema
`next/font/google` descarga fuentes desde `fonts.googleapis.com` durante `next build`, lo que hace fallar la compilación en sandboxes offline o entornos de agentes/CI sin acceso a red.

## Solución
Usar pilas tipográficas modernas locales/sistema en `tailwind.config.ts` (`sans` y `mono`) sin descargas externas en tiempo de compilación. Garantiza que `npm run check` y `next build` sean 100% deterministas y rápidos incluso sin red.
