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

- **Fase activa:** Capa 3 completada y verificada E2E en `labs-dev` (`/brain/radar` con briefings diarios, horario silencioso `20:30–08:30`, feed filtrado por relevancia con fechas y chapa `Profundizado`, promoción 1 clic al Inbox, CRUD de fuentes + simulador de newsletters, Cola de Jobs con auto-refresco en vivo 3s + duración + chapas de relevancia, y botón Backup Memoria JSON 0 € en `/brain`). Siguiente bloque planificado: Capa 3.5 (Backlog de Decisiones `/brain/backlog`).
- **Regla de avance:** No implementar código de una capa hasta aprobar su diseño en `PRD.md` y `TECH_STACK.md`.
