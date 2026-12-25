---
name: actualiza-contexto
description: >-
  Sincroniza la documentación de arquitectura, PRD, patrones UI y soluciones en .agents/context y docs/solutions
  de labs-web cuando el usuario solicita 'actualiza contexto', 'sincroniza el contexto' o al cerrar un hito/capa.
---

# Procedimiento de Sincronización de Contexto (`labs-web`)

Esta skill se activa cuando el usuario escribe órdenes como:
- *"Actualiza contexto"*
- *"Sincroniza el contexto"*
- Al cerrar formalmente una capa o hito importante de desarrollo en `labs-web`.

---

## 1. Actualización de Documentación Técnica y de Negocio

1. **Lectura previa:** Consulta `.agents/context/INDEX.md` para identificar exactamente qué documentos han quedado afectados.
2. **`PRD.md`:**
   - Actualiza el estado de las capas, zonas (`/`, `/brain/*`, `/portal/*`) y flujos implementados.
3. **`TECH_STACK.md`:**
   - Si se crearon nuevas rutas en `src/app/`, dominios en `src/components/<dominio>/`, clientes en `src/lib/brain/` o nuevas librerías en `package.json`, actualiza el árbol y el stack.
4. **`UI_PATTERNS.md`:**
   - Registra cualquier nuevo componente canónico creado en `src/components/ui/` o `src/components/shell/` con su ruta exacta y contrato de props para que los agentes (y La Churrería) lo reutilicen.
5. **`.env.example`:**
   - Verifica que toda nueva variable pública `NEXT_PUBLIC_*` esté documentada en `.env.example` y que no exista ninguna clave privada (`SUPABASE_SERVICE_ROLE_KEY`, API keys de IA) en el repositorio.
6. **SEO y Rutas Públicas (cuando aplique):**
   - Mantener las rutas privadas (`/brain/*`, `/portal/*`, `/login`) bloqueadas en `robots` (`Disallow`) y sincronizar el `sitemap` solo con rutas públicas activas.
7. **`docs/solutions/` (*Compound Engineering*):**
   - Si se resolvió un problema técnico no trivial (ej. auth SSR con `@supabase/ssr` o límites Server/Client), deja una ficha breve en `docs/solutions/`.

---

## 2. Validación de Integridad y Privacidad Previa al Cierre

Si el proyecto Next.js ya está inicializado:
1. Ejecuta la verificación completa:
   ```powershell
   npm run check
   ```
   *(Valida `tsc --noEmit --noUnusedLocals`, guardrails ESLint y `next build` con código 0).*
2. Verifica que todo componente nuevo en `src/components/` respete los sufijos web y el encabezado JSDoc `@tags` compatibles con `la-churreria/src/indexer.ts`.
3. Comprueba que no existan secretos, `service_role` ni correos personales hardcodeados en `src/`.
4. **Regla de Documentación Modular (*Progressive Disclosure*):** verifica que ningún `.md` en `.agents/context/` o `docs/` supere ~`20.000` caracteres (`~20 KB`) o `250` líneas; si alguno rebasa ese límite al crecer, divídelo en una subcarpeta temática con un `INDEX.md` corto (`<= 50` líneas) y subdocumentos focalizados (`~5–15 KB`), **eliminando el archivo monolítico original** (sin dejar punteros duplicados) y actualizando las referencias.

---

## 3. Confirmación al Usuario
Informa brevemente de los documentos actualizados y del resultado de `npm run check`.
