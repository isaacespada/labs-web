# 🧭 Router de Contexto para Agentes — `labs-web` (INDEX.md)

> **Instrucciones para agentes de IA:** Consulta únicamente los documentos necesarios para tu tarea específica. No leas todos los archivos del repositorio para evitar saturación de contexto y costes innecesarios de tokens.

---

## 🗺️ Mapa de Documentación de `labs-web`

| Si tu tarea trata de... | Consulta este documento | Ubicación |
| :--- | :--- | :--- |
| **Reglas duras de compilación, seguridad, auth o `@tags`** | `AGENTS.md` | Raíz (`/AGENTS.md`) |
| **Visión del producto, superficies (pública/privada/portal), roadmap y flujos** | `PRD.md` | `.agents/context/PRD.md` |
| **Stack frontend, auth SSR, comunicación con `labs-brain` y despliegue** | `TECH_STACK.md` | `.agents/context/TECH_STACK.md` |
| **Patrones visuales, componentes canónicos y arquetipos UI** | `UI_PATTERNS.md` | `.agents/context/UI_PATTERNS.md` |
| **Diccionario de `@tags` (cuando haya componentes implementados)** | `TAGS_TAXONOMY.md` | `.agents/context/TAGS_TAXONOMY.md` *(se generará al construir UI)* |
| **Skill de sincronización de contexto y validación web** | `actualiza-contexto` | `.agents/skills/actualiza-contexto/SKILL.md` |
| **Jerarquía del ecosistema, memoria en 3 capas y mapa completo de flujos E2E** | `BRAIN_ARCHITECTURE.md` | `../labs-brain/.agents/context/BRAIN_ARCHITECTURE.md` |
| **Arquitectura del Cerebro Vivo (Agente CTO, Aprobaciones, Working/Episodic Memory)** | `LIVING_BRAIN.md` | `../labs-brain/docs/LIVING_BRAIN.md` |
| **Hoja de ruta viva y pendientes priorizados del Brain** | `TODO.md` | `../labs-brain/TODO.md` |
| **Estándar universal de ingeniería agéntica** | `HOW_WE_WORK.md` | `../la-churreria/HOW_WE_WORK.md` |

---

## 🔗 Relación con Otros Repositorios del Ecosistema

- **`espadaworks-brain` (`isakespadaLabs/espadaworks-brain`, carpeta local `labs-brain`):** Capa superior (Cerebro Vivo / Agente CTO 24/7). Investiga, mantiene Working Memory + Memoria Episódica, ejecuta herramientas en vivo, gestiona aprobaciones *Interrupt-and-Resume* y despacha comandas aprobadas hacia `la-churreria`.
- **`la-churreria` (Venom, `isakespadaLabs/la-churreria`):** Brazo ejecutor de programación/QA (y Producto #1 ofrecido en instancias aisladas caja negra). En `espadaworks-web` se presenta comercialmente y cada cliente accede a su ficha en `/portal`.

---

## 📌 Estado Actual

- **Fase activa:** **PRODUCCIÓN 24/7 EN VIVO — EspadaWorks (`https://espadaworks.com`) + CAPA 6 (Cerebro Vivo)** desplegado en **Hetzner `CX33` + Coolify (`coolify-espadaworks-org`) + Cloudflare** conectado a `https://api.espadaworks.com` y Supabase `espadaworks-prod`.
- **Novedades recientes en UI:**
  - **Capa 6 en `/brain/assistant`, `/brain/inbox` y `/brain/radar`:** `LivingBrainPanel.tsx` (`ApprovalsTab.tsx` de Aprobaciones *Interrupt-and-Resume* con historial y cierre de variantes hermanas, `WorkingMemoryTab.tsx` con borrador protegido y creación de secciones, `EpisodicMemoryTab.tsx` con borrado y Reflexionar `0 €`, pestaña visual **`ProcessTiersTab.tsx`** con candado *in-flight* para editar los 7 procesos `C/B/A` + indicador `Tier S · Venom`, botón 1 clic **`Backup JSON`** y modal de 2 pasos **`BackupRestoreModal.tsx`** con verificación SHA-256 `dry_run` → confirmación explícita), `AssistantMessageBubble.tsx` (opciones 100 % dinámicas con estado resuelto atenuado, botón **Responder** por mensaje con barra de cita en `AssistantPage.tsx`, sincronización de canal en sesiones Telegram y limpieza de HTML de comandos rápidos), pestaña **⭐ Golden Evals** en `/brain/inbox` (`GoldenEvalsPanel.tsx` con diagnóstico ámbar de desajuste de activos y tier veraz derivado del precio de `targetModel`, `GoldenEvalCaseCard.tsx` con chips dinámicos clicables de activos esperados, `evals.client.ts`), control de 3 estados/4 acciones **`GoldenEvalControl.tsx`** (con confirmación `window.confirm` antes de eliminar) + formulario **`AnalysisCorrectionForm.tsx`** (veredicto + chips clicables de activos que se limpian automáticamente en `DISCARD`/`NEW_PRODUCT_IDEA`) + toggle persistente **`Pasar / Quitar del Backlog`** + botón **`Reanalizar` in-place en vivo** (con auto-refresco silencioso) en `AnalysisDetailPage.tsx` (`AnalysisCriticCard.tsx` + `AnalysisSummaryCard`), `InboxListPage.tsx` y `RadarPage.tsx` (`RadarItemCard.tsx`), además de navegación directa **`Volver a la web`** (`href="/"`) en `BrainShell.tsx` (escritorio y móvil) y `PortalShell.tsx`.
  - **Pre-venta IA blindada + Tiers Dinámicos en `/brain/presales`:** selector **`PresalesTierSelector.tsx`** (`Tier C Económico` · `Tier B Pro` · `Tier A Hardcore Opus` + aviso `Tier S · Venom próximamente`) sincronizado en vivo con `GET /api/v1/living-brain/tiers` (`presales.mockup` / `presales.estimate`), badge `Tier C/B/A` por propuesta y CTAs explícitas (`Generar/Regenerar/Aplicar hotfix (Tier X)`), polling asíncrono inmune a Cloudflare 100 s, `ActiveTaskBanner.tsx` con botón rojo **Detener proceso** real (`AbortSignal`), recuperación tras recargar (`F5`), y componentes modulares (`PresalesUrlForm.tsx`, `PresalesProposalsList.tsx`, `PresalesBudgetBox.tsx`).
- **Regla de avance:** Mantener `.agents/context/` sincronizado tras cada capa y verificar `tsc=0`, `eslint=0`, `next build=0`.
