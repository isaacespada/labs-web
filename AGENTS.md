# Directrices de Gobernanza y Constitución de `labs-web`

> **Constitución Técnica de Reglas Duras para Agentes de `espadaworks-web` (Web Pública + Panel Privado `/brain` + Portal `/portal` + `/preview/[token]`).**
> **Principio rector:** Código 100% mantenido y evolucionado por IA (*AI-First*), compatible con **Venom (`la-churreria`)** y **productizable para instancias cliente** (*Client-Ready by Design*).
> **Estado del proyecto:** Producción 24/7 en vivo (`https://espadaworks.com` · Hetzner CX33 + Coolify + Cloudflare).

---

## 1. Validación Automática Estricta y Guardrails Mecánicos (Feedback Loop IA)
- Tras cualquier cambio en `src/`, ejecutar el comando unificado de verificación (`npm run check`: `npx tsc --noEmit --noUnusedLocals` + ESLint con guardrails de arquitectura + `npm run build`) y validar **0 errores**.
- **Guardrails forzados por ESLint/CI (no solo texto):** techo duro de **450 líneas por archivo**, prohibición de `any`/`as any`, prohibición de variables/imports muertos y bloqueo de imports de utilidades servidor (`src/lib/supabase/server.ts`) desde componentes `'use client'`.

## 2. Empaquetado AI-First y Compatibilidad con La Churrería
- **Rutas finas en `src/app/`:** Los archivos `page.tsx` bajo `src/app/` solo gestionan enrutado, comprobación de sesión/rol y carga inicial en servidor; delegan toda la interfaz al componente `<DominioPage />` en `src/components/<dominio>/`.
- **Co-locación por dominio en `src/components/<dominio>/`:** Compatible 100% con el indexador (`src/indexer.ts`) y la poda automática de código muerto de `la-churreria`.
- **Primitivos protegidos en `src/components/ui/`:** Componentes base canónicos (nunca podados por La Churrería).
- **Techo de tamaño de archivo:** Objetivo **150–300 líneas**; techo duro **450 líneas** (por debajo del umbral de auto-escalado de 500 líneas de La Churrería).
- **Frontera Server vs. Client explícita:** Solo marcar `'use client'` en componentes interactivos concretos; mantener layouts y carga inicial en Server Components.

## 3. Seguridad y Fronteras de Acceso
- **Cero secretos privilegiados:** Jamás usar `SUPABASE_SERVICE_ROLE_KEY` ni API keys de IA en `labs-web`.
- **Protección SSR obligatoria:** Toda ruta bajo `/brain/*` (solo rol `owner`) y el futuro `/portal/*` (aislado por tenant) se valida en servidor antes de renderizar.
- **Aislamiento de `la-churreria`:** `labs-web` nunca expone código fuente, prompts internos, repositorios ni credenciales de `la-churreria`.

## 4. Indexación Semántica (`@tags` Obligatorios)
- Todo componente reutilizable en `src/components/` incluye en sus primeras líneas el encabezado JSDoc `@tags` y usa los sufijos web reconocidos por `la-churreria/src/indexer.ts`:
  ```typescript
  /**
   * @file AssetDetailCard.tsx
   * @module brain-assets
   * @tags @tag:ui:card @tag:flow:assets @tag:data:assets
   * @summary Tarjeta resumen de un activo y su estado estratégico.
   */
  ```
- Respetar los componentes canónicos documentados en `.agents/context/UI_PATTERNS.md`.

## 5. Fuente Única de Verdad de Base de Datos
- El esquema SQL se versiona exclusivamente en `labs-brain/supabase/migrations/`. `labs-web` consume tablas permitidas por RLS y la API autenticada de `labs-brain`.

## 6. Diseño Productizable para Clientes (`Client-Ready by Design`)
`espadaworks-web` sirve hoy la web de EspadaWorks y el panel privado del fundador, pero las vistas núcleo del Brain (`assistant`, `radar`, `backlog`, `assets`/memoria) deben mantenerse desacopladas de las vistas exclusivas de operación interna (`clients`, `presales`, `jobs`, `Golden Evals`, `ProcessTiersTab`):
- Evitar hardcodear nombres de marca o del propietario dentro de componentes de dominio reutilizables (preferir props, datos de API o configuración centralizada).
- Mantener cada pantalla de dominio modular para poder componer una futura interfaz simplificada **"Modo Cliente"** (Chat/Voz + Radar sectorial + Backlog aprobable hacia su Venom + Memoria de empresa) sin duplicar lógica ni exponer controles técnicos internos.

## 7. Router de Contexto y Documentación Modular (*Progressive Disclosure*)
- Antes de explorar el repositorio, consultar [.agents/context/INDEX.md](.agents/context/INDEX.md).
- **Límite de tamaño en `.md`:** ningún documento en `.agents/context/` o `docs/` debe superar **~`20.000` caracteres (~`20 KB`) o `250` líneas**. Cuando un documento crezca por encima de ese umbral, debe dividirse en una **subcarpeta temática** con un `INDEX.md` corto (`<= 50` líneas) y subdocumentos focalizados (`~5–15 KB` / `~70–180` líneas cada uno), **eliminando el archivo monolítico original** (sin dejar punteros duplicados) y actualizando las referencias, para que el Brain (`inspect_asset_repo`), Antigravity y Venom lleguen a tiro hecho en 1–2 lecturas.
