# 🛠️ Stack y Arquitectura Técnica — `labs-web` (TECH_STACK.md)

> **Especificación técnica AI-First y *dogfooding* nativo con La Churrería.**
> **Versión:** 1.0 (Stack aprobado)

---

## 1. Principios de Empaquetado AI-First (y Compatibilidad con La Churrería)

1. **Rutas ultra-finas (`src/app/`) + UI por dominio (`src/components/<dominio>/`):**
   - `src/app/**/page.tsx` solo actúa como entrada Next.js (auth SSR + carga inicial -> renderiza `<DominioPage />`).
   - Toda la lógica visual vive co-localizada en `src/components/<dominio>/`, compatible 100% con `la-churreria/src/indexer.ts` y la poda automática de código muerto.
2. **Primitivos canónicos protegidos (`src/components/ui/`):** componentes shadcn/ui y envoltorios base protegidos frente a poda automática.
3. **Archivos cortos (150–300 líneas objetivo, techo duro 450):** siempre por debajo del umbral de auto-escalado de 500 líneas de La Churrería.
4. **Frontera Server/Client sin ambigüedad:** Server Components en `src/app/`; `'use client'` explícito solo en componentes interactivos.
5. **Contratos Zod en la frontera con `labs-brain`:** `src/lib/brain/` valida cada respuesta de la API de `labs-brain`.
6. **Verificación en 1 comando (`npm run check`):** `tsc --noEmit --noUnusedLocals` + lint + `next build`.

---

## 2. Stack Técnico Aprobado

| Capa | Tecnología | Motivo |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router) + React + TypeScript (`strict: true`) | SEO nativo (SSR/SSG) para la cara pública + protección SSR limpia de `/brain/*` y futuro `/portal/*`. |
| **Estilos y UI** | Tailwind CSS + shadcn/ui + Lucide Icons | Código 100% inspeccionable, máxima precisión con agentes IA e identidad propia de Labs. |
| **Autenticación y Datos** | `@supabase/supabase-js` + `@supabase/ssr` | Cookies HttpOnly en middleware/Server Components y lecturas protegidas por RLS. |
| **Validación** | Zod | Formularios y contratos tipados hacia `labs-brain`. |
| **Hosting** | Vercel Hobby (`isaacespada/labs-web`) | Despliegue continuo sin coste para Capas 1–3; dominio Cloudflare enlazable cuando se compre. |

---

## 3. Estrategia de Comunicación con Supabase y `labs-brain`

- **Auth SSR:** gestionada por Supabase Auth vía `@supabase/ssr`. El middleware protege `/brain/*` antes de renderizar cualquier vista privada.
- **Lecturas protegidas por RLS:** `labs-web` puede leer vistas/tablas permitidas de Supabase usando el JWT de sesión.
- **Acciones inteligentes y operaciones del motor:** `labs-web` invoca la API REST de `labs-brain` vía `src/lib/brain/` enviando `Authorization: Bearer <access_token>`.
- **Zero Secrets Leak:** solo usa `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` y `NEXT_PUBLIC_BRAIN_API_URL`. Jamás almacena `SUPABASE_SERVICE_ROLE_KEY` ni claves de Gemini.

---

## 4. Estructura de Carpetas AI-First (`labs-web`)

```text
labs-web/
├── AGENTS.md
├── .agents/
│   ├── context/
│   │   ├── INDEX.md
│   │   ├── PRD.md
│   │   ├── TECH_STACK.md
│   │   ├── UI_PATTERNS.md
│   │   └── TAGS_TAXONOMY.md      # Generado por La Churrería al crear UI
│   └── skills/                   # Estándar abierto SKILL.md (agentskills.io)
│       └── actualiza-contexto/
├── docs/
│   └── solutions/                # Memoria de problemas resueltos (Compound Engineering)
├── package.json
├── next.config.ts
├── tsconfig.json
├── .env.example
└── src/
    ├── middleware.ts             # Protección SSR de /brain/* (y futuro /portal/*)
    ├── lib/                      # Capa de datos y clientes (sin UI)
    │   ├── utils.ts              # Helper cn() (clsx + tailwind-merge)
    │   ├── supabase/
    │   │   ├── client.ts         # Cliente navegador (@supabase/ssr)
    │   │   └── server.ts         # Cliente servidor + getOwnerSession()
    │   └── brain/                # Clientes tipados + schemas Zod por dominio
    │       ├── brain.http.ts
    │       ├── brain.schemas.ts
    │       ├── portal.client.ts
    │       ├── presales.client.ts
    │       ├── assistant.client.ts
    │       └── brain.client.ts
    ├── components/               # Compatible 100% con la-churreria/src/indexer.ts
    │   ├── ui/                   # Primitivos canónicos protegidos (Modo Noche + Día)
    │   │   ├── ThemeProvider.tsx
    │   │   ├── ThemeToggleButton.tsx
    │   │   ├── ActionButton.tsx
    │   │   ├── SurfaceCard.tsx
    │   │   ├── StatusBadge.tsx
    │   │   └── DialogModal.tsx
    │   ├── public/               # Cara pública comercial de Isakespada Labs + formulario de leads
    │   │   ├── LeadRequestForm.tsx
    │   │   └── LandingPage.tsx
    │   ├── auth/                 # Login privado owner
    │   │   └── LoginPage.tsx
    │   ├── shell/                # Navegación y layout privado de /brain
    │   │   └── BrainShell.tsx
    │   ├── dashboard/            # Salud del motor, presupuesto Free-First y proveedores
    │   │   └── BrainDashboardPage.tsx
    │   ├── assets/               # Gestor de Activos, Memoria Viva, Repos Git y Context Pack
    │   │   ├── AssetsListPage.tsx
    │   │   ├── AssetCreateModal.tsx
    │   │   ├── AssetReposCard.tsx
    │   │   └── AssetDetailPage.tsx
    │   ├── jobs/                 # Visor de cola brain_jobs + Ping E2E
    │   │   └── JobsListPage.tsx
    │   ├── inbox/                # Capa 2: Analizador de URLs + Abogado del Diablo
    │   │   ├── VerdictBadge.tsx
    │   │   ├── InboxListPage.tsx
    │   │   └── AnalysisDetailPage.tsx
    │   ├── radar/                # Capa 3: Radar Autónomo 24/7 + Fuentes + Briefings
    │   │   ├── RadarBadges.tsx
    │   │   ├── RadarBriefingCard.tsx
    │   │   ├── RadarSourcesCard.tsx
    │   │   └── RadarPage.tsx
    │   ├── backlog/              # Capa 3.5: Bandeja de Decisiones + Comandas Venom
    │   │   ├── BacklogBadges.tsx
    │   │   ├── BacklogCreateModal.tsx
    │   │   ├── BacklogItemCard.tsx
    │   │   └── BacklogPage.tsx
    │   ├── clients/              # Capa 4 (Owner): Gestor comercial de Leads y Clientes contratados
    │   │   ├── ClientProjectAdminCard.tsx
    │   │   └── ClientsAdminPage.tsx
    │   ├── presales/             # Capa 4.5 (Owner): Estudio Pre-venta IA, editor y visor sandboxed
    │   │   ├── MockupPreviewFrame.tsx
    │   │   ├── PresalesProposalEditor.tsx
    │   │   └── PresalesStudioPage.tsx
    │   ├── assistant/            # Capa 5a (Owner): Historial Telegram Voz, selector/preview de voz y Chat Web
    │   │   ├── VoiceSettingsBar.tsx
    │   │   └── AssistantPage.tsx
    │   └── portal/               # Capa 4 + 4.5 (Multi-Tenant): Hub de Servicios + propuestas/maquetas publicadas
    │       ├── PortalShell.tsx
    │       ├── ClientProposalCard.tsx
    │       └── PortalProjectsPage.tsx
    └── app/                      # Rutas Next.js ultra-finas (solo auth + carga SSR)
        ├── globals.css
        ├── layout.tsx
        ├── page.tsx              # Renderiza <LandingPage />
        ├── robots.ts             # Bloquea /brain, /portal y /login en buscadores
        ├── login/
        │   └── page.tsx          # Renderiza <LoginPage />
        └── brain/
            ├── layout.tsx        # Verifica getOwnerSession() -> <BrainShell>
            ├── page.tsx          # Renderiza <BrainDashboardPage />
            ├── inbox/
            │   ├── page.tsx      # Renderiza <InboxListPage />
            │   └── [id]/page.tsx # Renderiza <AnalysisDetailPage />
            ├── radar/
            │   └── page.tsx      # Renderiza <RadarPage />
            ├── backlog/
            │   └── page.tsx      # Renderiza <BacklogPage />
            ├── clients/
            │   └── page.tsx      # Renderiza <ClientsAdminPage />
            ├── assets/
            │   ├── page.tsx      # Renderiza <AssetsListPage />
            │   └── [slug]/page.tsx # Renderiza <AssetDetailPage />
            └── jobs/
                └── page.tsx      # Renderiza <JobsListPage />
        └── portal/               # Capa 4: Hub Multi-Tenant protegido SSR (launcher a Venom HQ)
            ├── layout.tsx        # Verifica getAuthenticatedSession() -> <PortalShell>
            └── page.tsx          # Renderiza <PortalProjectsPage />
```

---

## 5. Riesgos Técnicos y Restricciones Conocidas

1. **Vercel Hobby y uso comercial:** restringido a uso personal/no comercial. Sirve para Capas 1–3; antes de comercializar servicios y abrir `/portal` en Capa 4, migrar a Vercel Pro (20 USD/mes) o Cloudflare Pages/Workers.
2. **Contratos entre dos repositorios:** rutas de `labs-brain` versionadas (`/api/v1/...`) y validadas con Zod en `src/lib/brain/`.
3. **Separación estética:** layout de `/` (marca pública) y `/brain` (panel operativo) completamente desacoplados.
