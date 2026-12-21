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
| **Jerarquía del ecosistema, cerebro en 3 capas y adaptabilidad futura** | `BRAIN_ARCHITECTURE.md` | `../labs-brain/.agents/context/BRAIN_ARCHITECTURE.md` |
| **Estándar universal de ingeniería agéntica** | `HOW_WE_WORK.md` | `../la-churreria/HOW_WE_WORK.md` |

---

## 🔗 Relación con Otros Repositorios del Ecosistema

- **`labs-brain` (`isakespadaLabs/labs-brain`):** Capa superior (CEO / Yo Duplicado 24/7). Investiga, mantiene la memoria en 3 capas, decide con Isaac y despacha comandas aprobadas hacia `la-churreria` para evolucionar `labs-web`, `la-churreria` y el propio `labs-brain` mediante PRs aislados.
- **`la-churreria`:** Brazo ejecutor de programación/QA (y Producto #1 ofrecido como servicio gestionado). En `labs-web` se presenta comercialmente y, en Capa 4, cada cliente solo accede al estado de su proyecto en `/portal`.

---

## 📌 Estado Actual

- **Fase activa:** Capa 3.5 completada y verificada E2E en `labs-dev` (`/brain/backlog` con 5 pestañas de estado, filtro por activo, creación manual, descarte con checkbox opcional a `brain_lessons`, generador/copiado de Comanda Venom 0 € + `pr_url`, y botones 1 clic `Pasar a Backlog` en `/brain/radar` y `/brain/inbox/[id]`). Siguiente bloque planificado: Capa 3.6 (Repos Git en Activos + Sincronizador `[AUTO-GIT]`).
- **Regla de avance:** No implementar código de una capa hasta aprobar su diseño en `PRD.md` y `TECH_STACK.md`.
