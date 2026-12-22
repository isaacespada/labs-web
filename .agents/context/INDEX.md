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

- **Fase activa:** **Producto Local 100 % Completado + Paquete de Producción 24/7 Listo** (Capas 1–5a + 4.5 + 4.6 verificadas E2E en `labs-dev`). `labs-web` preparado con `output: 'standalone'` + `Dockerfile` multi-stage listo para **Hetzner `CX33` + Coolify + Cloudflare** (sin restricción comercial). Guía paso a paso en `../labs-brain/docs/DEPLOY_PRODUCTION.md` y mapa gráfico de infraestructura en `../labs-brain/.agents/context/BRAIN_ARCHITECTURE.md` (sección 9).
- **Regla de avance:** No implementar código de una capa o despliegue hasta aprobar su diseño.
