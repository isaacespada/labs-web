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
| **Estándar universal de ingeniería agéntica** | `HOW_WE_WORK.md` | `../la-churreria/HOW_WE_WORK.md` |

---

## 🔗 Relación con Otros Repositorios del Ecosistema

- **`labs-brain` (`isakespadaLabs/labs-brain`):** Capa superior (CEO / Yo Duplicado 24/7). Investiga, mantiene la memoria en 3 capas, decide con Isaac y despacha comandas aprobadas hacia `la-churreria` para evolucionar `labs-web`, `la-churreria` y el propio `labs-brain` mediante PRs aislados.
- **`la-churreria`:** Brazo ejecutor de programación/QA (y Producto #1 ofrecido como servicio gestionado). En `labs-web` se presenta comercialmente y, en Capa 4, cada cliente solo accede al estado de su proyecto en `/portal`.

---

## 📌 Estado Actual

- **Fase activa:** **Producto Local 100 % Completado** (Capas 1, 2, 3, 3.5, 3.6, 4, 4.5, 4.6 y 5a verificadas E2E en `labs-dev`). Última capa cerrada: **Capa 4.6 (Rediseño Exprés desde URL + Presentación Compartible `/preview/[token]`)** añadiendo en `/brain/presales` la pestaña **Desde URL** (auditoría + maqueta en 1 clic desde cualquier web real), la barra revocable `PresalesShareBar` (*Crear enlace / Copiar para WhatsApp / Abrir / Revocar*), la vista pública sin login `/preview/[token]` (`PublicPreviewPage`) y la guarda `__labsNavGuard` en `MockupPreviewFrame` contra saltos `srcDoc` hacia `/login`. Mapa completo de flujos documentado en `../labs-brain/.agents/context/BRAIN_ARCHITECTURE.md` (sección 8).
- **Regla de avance:** No implementar código de una capa o despliegue hasta aprobar su diseño.
