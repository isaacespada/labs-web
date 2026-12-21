/**
 * @file LandingPage.tsx
 * @module public
 * @tags @tag:ui:screen @tag:flow:public-showcase @tag:data:public
 * @summary Cara pública v0 de Isaac Espada Labs con identidad técnica y acceso a /brain.
 */
import { ArrowRight, Bot, Cpu, Layers, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import { ThemeToggleButton } from '@/components/ui/ThemeToggleButton';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-bg text-fg">
      <header className="sticky top-0 z-30 border-b border-border/80 bg-bg/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-fg font-mono text-xs font-bold">
              IL
            </span>
            <span>Isaac Espada Labs</span>
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggleButton />
            <Link
              href="/brain"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-2 text-sm font-medium transition hover:bg-surface-muted"
            >
              Labs Brain
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-20">
        <section className="max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-fg-muted">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Laboratorio independiente de ingeniería agéntica y productos IA
          </div>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Software autónomo, arquitectura de producción y criterio técnico real.
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-fg-muted">
            Isaac Espada Labs diseña y opera sistemas agénticos de ingeniería. Nuestro servicio
            gestionado principal, <strong className="text-fg">La Churrería</strong>, evoluciona
            repositorios de producto con control de calidad estricto, trazabilidad completa y
            aprobación humana en cada paso.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-accent-fg transition hover:opacity-90"
            >
              Acceso privado
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#servicios"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-medium text-fg transition hover:bg-surface-muted"
            >
              Ver capacidades
            </a>
          </div>
        </section>

        <section id="servicios" className="mt-20 grid gap-5 md:grid-cols-3">
          <SurfaceCard>
            <Cpu className="mb-4 h-5 w-5 text-fg" />
            <h2 className="text-base font-semibold">La Churrería (Servicio Gestionado)</h2>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">
              Fábrica multi-agente dedicada por proyecto. Conectamos tus repositorios en nuestra
              infraestructura aislada y gestionas PRD, seguimiento y aprobaciones desde tu panel.
            </p>
          </SurfaceCard>

          <SurfaceCard>
            <ShieldCheck className="mb-4 h-5 w-5 text-fg" />
            <h2 className="text-base font-semibold">Guardrails y Verificación Real</h2>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">
              Compilación estricta, reglas arquitectónicas mecánicas y revisión semántica antes de
              cada Pull Request. Cero cambios a ciegas en producción.
            </p>
          </SurfaceCard>

          <SurfaceCard>
            <Layers className="mb-4 h-5 w-5 text-fg" />
            <h2 className="text-base font-semibold">I+D Continuo y Nuevos Productos</h2>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">
              Nuestro motor interno evalúa avances del ecosistema IA cada semana para incorporar
              nuevas capacidades al laboratorio y lanzar productos propios.
            </p>
          </SurfaceCard>
        </section>

        <section className="mt-16 rounded-2xl border border-border bg-surface p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-fg-muted">
                <Bot className="h-4 w-4" />
                Admisión bajo conversación previa
              </div>
              <h3 className="mt-2 text-xl font-semibold">
                ¿Quieres evaluar La Churrería para tu producto?
              </h3>
              <p className="mt-2 text-sm text-fg-muted">
                Trabajamos con plazas limitadas y revisión manual de arquitectura antes de activar
                cualquier proyecto gestionado. Próximamente habilitaremos solicitudes directas y
                portal de clientes.
              </p>
            </div>
            <Link
              href="/brain"
              className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-border bg-bg px-4 py-2.5 text-sm font-medium transition hover:bg-surface-muted"
            >
              Panel interno
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 text-xs text-fg-muted">
          <span>© {new Date().getFullYear()} Isaac Espada Labs</span>
          <span className="font-mono">Capa 1 · v0.1</span>
        </div>
      </footer>
    </div>
  );
}
