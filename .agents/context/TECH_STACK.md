# 🛠️ Stack y Arquitectura Técnica — `espadaworks-web` (TECH_STACK.md)

> **Especificación técnica AI-First y *dogfooding* nativo con Venom (`la-churreria`).**
> **Versión:** 2.5 (Producción 24/7 en Hetzner CX33 + Coolify + Cloudflare + Capa 6 Cerebro Vivo + **Prospección Instagram Híbrida Vía A/B** + Golden Evals Jaccard + Backup/Restore 3-2-1 + Reanálisis in-place)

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
| **Hosting** | **Hetzner `CX33` + Coolify (`coolify-espadaworks-org`) + Cloudflare (`espadaworks.com`)** | Next.js 15.5.31 `output: 'standalone'` en Docker multi-stage; 0 € extra, sin restricción comercial de Vercel Hobby y en la misma organización `isakespadaLabs`. |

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
    │       ├── presales.client.ts       # Polling asíncrono (Web + Instagram), capabilities Apify, STOP y quality_tier C/B/A
    │       ├── assistant.client.ts      # Mensajes con Reply, canal activo y selectMessageOption
    │       ├── evals.client.ts          # Capa 6: Runner de Golden Evals (casos, modelos, ejecuciones y edición/archivado)
    │       ├── living-brain.client.ts   # Capa 6: Working/Episodic Memory, Pending Actions, Tiers, Reflect y Backup/Restore JSON
    │       └── brain.client.ts
    ├── components/               # Compatible 100% con la-churreria/src/indexer.ts
    │   ├── ui/                   # Primitivos canónicos protegidos (Modo Noche + Día)
    │   │   ├── EspadaWorksLogo.tsx
    │   │   ├── ThemeProvider.tsx
    │   │   ├── ThemeToggleButton.tsx
    │   │   ├── ActionButton.tsx
    │   │   ├── SurfaceCard.tsx
    │   │   ├── StatusBadge.tsx
    │   │   └── DialogModal.tsx
    │   ├── public/               # Cara pública comercial de EspadaWorks + formulario de leads
    │   │   ├── LeadRequestForm.tsx
    │   │   └── LandingPage.tsx
    │   ├── auth/                 # Login privado owner / clientes
    │   │   └── LoginPage.tsx
    │   ├── shell/                # Navegación y layout privado de /brain (responsive móvil + desktop + Volver a la web)
    │   │   └── BrainShell.tsx
    │   ├── dashboard/            # Salud del motor, presupuesto Free-First y Backup JSON
    │   │   └── BrainDashboardPage.tsx
    │   ├── assets/               # Gestor de Activos, Memoria Viva, Repos Git y Context Pack
    │   │   ├── AssetsListPage.tsx
    │   │   ├── AssetCreateModal.tsx
    │   │   ├── AssetReposCard.tsx
    │   │   └── AssetDetailPage.tsx
    │   ├── jobs/                 # Visor de cola brain_jobs + Ping E2E
    │   │   └── JobsListPage.tsx
    │   ├── inbox/                # Capa 2 + 6: Analizador de URLs, Abogado del Diablo, /reanalyze en vivo y Golden Evals con activos
    │   │   ├── VerdictBadge.tsx
    │   │   ├── InboxListPage.tsx
    │   │   ├── GoldenEvalControl.tsx
    │   │   ├── GoldenEvalsPanel.tsx
    │   │   ├── GoldenEvalCaseCard.tsx
    │   │   ├── AnalysisCorrectionForm.tsx
    │   │   ├── AnalysisCriticCard.tsx
    │   │   └── AnalysisDetailPage.tsx
    │   ├── radar/                # Capa 3 + 6: Radar Autónomo 24/7 + Fuentes + Briefings + Reanalizar por tarjeta
    │   │   ├── RadarBadges.tsx
    │   │   ├── RadarBriefingCard.tsx
    │   │   ├── RadarItemCard.tsx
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
    │   ├── presales/             # Capas 4.5–4.6 (Owner + Público): Estudio Pre-venta IA (Web + Instagram Vía A/B + Solicitud), STOP y /preview
    │   │   ├── ActiveTaskBanner.tsx
    │   │   ├── MockupPreviewFrame.tsx
    │   │   ├── PresalesBudgetBox.tsx
    │   │   ├── PresalesInstagramDmBox.tsx
    │   │   ├── PresalesInstagramForm.tsx
    │   │   ├── PresalesLeadForm.tsx
    │   │   ├── PresalesProposalEditor.tsx
    │   │   ├── PresalesProposalsList.tsx
    │   │   ├── PresalesShareBar.tsx
    │   │   ├── PresalesStudioPage.tsx
    │   │   ├── PresalesTierSelector.tsx
    │   │   ├── PresalesUrlForm.tsx
    │   │   └── PublicPreviewPage.tsx
    │   ├── assistant/            # Capas 5a–6 (Owner): Cerebro Vivo, Voz, Opciones Dinámicas, Tiers IA, Backup/Restore y Reply
    │   │   ├── ApprovalsTab.tsx
    │   │   ├── AssistantMessageBubble.tsx
    │   │   ├── AssistantPage.tsx
    │   │   ├── BackupRestoreModal.tsx
    │   │   ├── EpisodicMemoryTab.tsx
    │   │   ├── LivingBrainPanel.tsx
    │   │   ├── ProcessTiersTab.tsx
    │   │   ├── VoiceSettingsBar.tsx
    │   │   └── WorkingMemoryTab.tsx
    │   └── portal/               # Capa 4 + 4.5 (Multi-Tenant): Hub de Servicios + propuestas/maquetas
    │       ├── PortalShell.tsx
    │       ├── ClientProposalCard.tsx
    │       └── PortalProjectsPage.tsx
    └── app/                      # Rutas Next.js ultra-finas (solo auth + carga SSR)
        ├── globals.css
        ├── icon.jpg              # Favicon oficial EspadaWorks
        ├── layout.tsx
        ├── page.tsx              # Renderiza <LandingPage />
        ├── robots.ts             # Bloquea /brain, /portal y /login en buscadores
        ├── login/
        │   └── page.tsx          # Renderiza <LoginPage />
        ├── preview/
        │   └── [token]/page.tsx  # Renderiza <PublicPreviewPage /> (sin login, WhatsApp)
        ├── brain/
        │   ├── layout.tsx        # Verifica getOwnerSession() -> <BrainShell>
        │   ├── page.tsx          # Renderiza <BrainDashboardPage />
        │   ├── assistant/
        │   │   └── page.tsx      # Renderiza <AssistantPage />
        │   ├── presales/
        │   │   └── page.tsx      # Renderiza <PresalesStudioPage />
        │   ├── inbox/
        │   │   ├── page.tsx      # Renderiza <InboxListPage />
        │   │   └── [id]/page.tsx # Renderiza <AnalysisDetailPage />
        │   ├── radar/
        │   │   └── page.tsx      # Renderiza <RadarPage />
        │   ├── backlog/
        │   │   └── page.tsx      # Renderiza <BacklogPage />
        │   ├── clients/
        │   │   └── page.tsx      # Renderiza <ClientsAdminPage />
        │   ├── assets/
        │   │   ├── page.tsx      # Renderiza <AssetsListPage />
        │   │   └── [slug]/page.tsx # Renderiza <AssetDetailPage />
        │   └── jobs/
        │       └── page.tsx      # Renderiza <JobsListPage />
        └── portal/               # Capa 4: Hub Multi-Tenant protegido SSR (launcher a Venom HQ)
            ├── layout.tsx        # Verifica getAuthenticatedSession() -> <PortalShell>
            └── page.tsx          # Renderiza <PortalProjectsPage />
```

---

## 5. Riesgos Técnicos y Restricciones Conocidas

1. **Variables `NEXT_PUBLIC_*` en Coolify:** deben marcarse como *Available at Buildtime* en Coolify para quedar embebidas en el bundle standalone de Next.js (`NODE_ENV` solo *Runtime* para no omitir `devDependencies` durante `next build`).
2. **Contratos entre dos repositorios:** rutas de `espadaworks-brain` versionadas (`/api/v1/...`) y validadas con Zod en `src/lib/brain/`.
3. **Separación estética:** layout de `/` (marca pública) y `/brain` (panel operativo) completamente desacoplados.
