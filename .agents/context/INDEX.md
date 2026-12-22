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
| **Arquitectura Capa 6 — Cerebro Vivo (Agente CTO, Aprobaciones, Working/Episodic Memory)** | `LAYER6_LIVING_BRAIN.md` | `../labs-brain/docs/LAYER6_LIVING_BRAIN.md` |
| **Estándar universal de ingeniería agéntica** | `HOW_WE_WORK.md` | `../la-churreria/HOW_WE_WORK.md` |

---

## 🔗 Relación con Otros Repositorios del Ecosistema

- **`espadaworks-brain` (`isakespadaLabs/espadaworks-brain`, carpeta local `labs-brain`):** Capa superior (Cerebro Vivo / Agente CTO 24/7). Investiga, mantiene Working Memory + Memoria Episódica, ejecuta herramientas en vivo, gestiona aprobaciones *Interrupt-and-Resume* y despacha comandas aprobadas hacia `la-churreria`.
- **`la-churreria` (Venom, `isakespadaLabs/la-churreria`):** Brazo ejecutor de programación/QA (y Producto #1 ofrecido en instancias aisladas caja negra). En `espadaworks-web` se presenta comercialmente y cada cliente accede a su ficha en `/portal`.

---

## 📌 Estado Actual

- **Fase activa:** **PRODUCCIÓN 24/7 EN VIVO — EspadaWorks (`https://espadaworks.com`) + CAPA 6 (Cerebro Vivo)** desplegado en **Hetzner `CX33` + Coolify (`coolify-espadaworks-org`) + Cloudflare** conectado a `https://api.espadaworks.com` y Supabase `espadaworks-prod`.
- **Novedades recientes en UI:**
  - **Capa 6 en `/brain/assistant`:** `LivingBrainPanel.tsx` (Aprobaciones *Interrupt-and-Resume*, editor de `Working Memory`, `Memoria Episódica` + botón Reflexionar `0 €`) y badges de traza de herramientas en `AssistantPage.tsx`.
  - **Pre-venta IA blindada en `/brain/presales`:** polling asíncrono inmune a Cloudflare 100 s, `ActiveTaskBanner.tsx` con botón rojo **Detener proceso** real y recuperación de estado tras recargar (`F5`).
- **Regla de avance:** Mantener `.agents/context/` sincronizado tras cada capa y verificar `tsc=0`, `eslint=0`, `next build=0`.
