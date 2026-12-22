/**
 * @file LandingPage.tsx
 * @module public
 * @tags @tag:ui:screen @tag:flow:public-showcase @tag:data:public
 * @summary Escaparate comercial de Isakespada Labs, servicio gestionado Venom, productos del laboratorio y solicitud de acceso.
 */
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Cpu,
  FlaskConical,
  Layers,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import Link from 'next/link';
import { LeadRequestForm } from '@/components/public/LeadRequestForm';
import { EspadaWorksLogo } from '@/components/ui/EspadaWorksLogo';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import { ThemeToggleButton } from '@/components/ui/ThemeToggleButton';

const labProducts = [
  {
    name: 'Venom',
    tag: 'Servicio Gestionado · Activo',
    tone: 'success' as const,
    description:
      'Fábrica autónoma multi-agente dedicada por proyecto. Se acopla a tus repositorios en nuestra infraestructura aislada, evoluciona tu código con guardrails mecánicos y te entrega visibilidad total en tu Panel de Control.',
  },
  {
    name: 'Gordite',
    tag: 'Caso de Laboratorio · Producción',
    tone: 'info' as const,
    description:
      'Primer producto real operado sobre Venom en producción. Valida a diario nuestro ciclo completo de PRD vivo, solicitudes de cambio, QA semántico y entregas continuas.',
  },
  {
    name: 'Próximos Productos de Labs',
    tag: 'En incubación',
    tone: 'neutral' as const,
    description:
      'Espacio reservado para herramientas y micro-productos propios nacidos de nuestra investigación continua 24/7 en inteligencia artificial aplicada.',
  },
];

const venomSteps = [
  {
    step: '01',
    title: 'Admisión y arquitectura',
    text: 'Revisamos tu stack, repositorios y objetivos manualmente antes de activar tu instancia aislada.',
  },
  {
    step: '02',
    title: 'Pide cambios en tu Panel',
    text: 'Solicitas mejoras y revisas tu PRD vivo desde tu Portal de Cliente privado, sin tocar infraestructura.',
  },
  {
    step: '03',
    title: 'Venom programa y verifica',
    text: 'Agentes especializados trabajan en ramas aisladas con compilación estricta, lint y QA semántico.',
  },
  {
    step: '04',
    title: 'Apruebas en 1 clic',
    text: 'Revisas cada entrega o parche de seguridad y decides si se aprueba o pide ajustes. Control 100% tuyo.',
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-bg text-fg">
      <header className="sticky top-0 z-30 border-b border-border/80 bg-bg/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3.5 sm:px-6 sm:py-4">
          <Link href="/" className="flex shrink-0 items-center gap-2 font-semibold tracking-tight sm:gap-2.5">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-fg">
              <EspadaWorksLogo className="h-5 w-5" />
            </span>
            <span className="text-sm sm:text-base">EspadaWorks</span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm text-fg-muted md:flex">
            <a href="#venom" className="hover:text-fg">
              Venom
            </a>
            <a href="#productos" className="hover:text-fg">
              Laboratorio
            </a>
            <a href="#solicitar" className="hover:text-fg">
              Solicitar acceso
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggleButton />
            <Link
              href="/portal"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium transition hover:bg-surface-muted sm:px-3.5 sm:py-2 sm:text-sm"
            >
              <Lock className="h-3.5 w-3.5 shrink-0" />
              <span>Portal</span>
              <span className="hidden sm:inline">Clientes</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20">
        <section className="max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-2xl border border-border bg-surface px-3 py-1.5 text-xs font-medium text-fg-muted sm:rounded-full">
            <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
            <span>Laboratorio independiente de ingeniería agéntica y software autónomo</span>
          </div>
          <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Ingeniería agéntica de producción para productos que no se detienen.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-fg-muted sm:mt-5 sm:text-lg">
            En <strong className="text-fg">EspadaWorks</strong> construimos y operamos sistemas
            vivos de desarrollo. Nuestro servicio gestionado principal,{' '}
            <strong className="text-fg">Venom</strong>, se integra con tu proyecto en infraestructura
            aislada para acelerar entregas, reforzar seguridad y darte el control total desde un
            panel privado.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#solicitar"
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-accent-fg transition hover:opacity-90"
            >
              Solicitar acceso a Venom
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#venom"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-medium text-fg transition hover:bg-surface-muted"
            >
              Cómo funciona
            </a>
          </div>
        </section>

        <section id="venom" className="mt-20 space-y-8">
          <div className="max-w-2xl">
            <div className="font-mono text-xs uppercase tracking-wider text-fg-muted">
              Servicio gestionado principal
            </div>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              Venom: tu fábrica de desarrollo viva, sin gestionar infraestructura
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">
              Cada mejora que descubre nuestro laboratorio en modelos, guardrails o seguridad se
              incorpora al motor de Venom y beneficia automáticamente a todos los proyectos activos.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <SurfaceCard>
              <Cpu className="mb-4 h-5 w-5 text-fg" />
              <h3 className="text-base font-semibold">Instancia aislada por proyecto</h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                Conectamos tus repositorios en nuestra infraestructura segura. Tus datos y código
                jamás se mezclan con otros clientes ni se exponen al exterior.
              </p>
            </SurfaceCard>

            <SurfaceCard>
              <ShieldCheck className="mb-4 h-5 w-5 text-fg" />
              <h3 className="text-base font-semibold">Guardrails mecánicos y QA real</h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                Tipado estricto, reglas de arquitectura verificadas automáticamente y validación
                semántica antes de cada entrega. Cero cambios a ciegas en producción.
              </p>
            </SurfaceCard>

            <SurfaceCard>
              <Layers className="mb-4 h-5 w-5 text-fg" />
              <h3 className="text-base font-semibold">Panel de Control para el cliente</h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                Accede en tiempo real a tu PRD vivo, solicita nuevas funcionalidades, sigue el
                progreso de cada hito y aprueba entregas o parches en 1 clic.
              </p>
            </SurfaceCard>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {venomSteps.map((s) => (
              <SurfaceCard key={s.step} className="space-y-2">
                <span className="font-mono text-xs font-semibold text-fg-muted">{s.step}</span>
                <h3 className="text-sm font-semibold">{s.title}</h3>
                <p className="text-xs leading-relaxed text-fg-muted">{s.text}</p>
              </SurfaceCard>
            ))}
          </div>
        </section>

        <section id="productos" className="mt-20 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-fg-muted">
                <FlaskConical className="h-3.5 w-3.5" />
                Productos y Casos del Laboratorio
              </div>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                Ecosistema vivo en evolución continua
              </h2>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {labProducts.map((product) => (
              <SurfaceCard key={product.name} className="flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <StatusBadge tone={product.tone}>{product.tag}</StatusBadge>
                  <h3 className="text-lg font-semibold">{product.name}</h3>
                  <p className="text-sm leading-relaxed text-fg-muted">{product.description}</p>
                </div>
              </SurfaceCard>
            ))}
          </div>
        </section>

        <section id="solicitar" className="mt-16 rounded-2xl border border-border bg-surface p-5 sm:mt-20 sm:p-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-fg-muted">
                <Bot className="h-4 w-4" />
                Admisión bajo conversación previa
              </div>
              <h2 className="text-2xl font-semibold tracking-tight">
                Solicita acceso gestionado a Venom
              </h2>
              <p className="text-sm leading-relaxed text-fg-muted">
                Trabajamos con plazas limitadas para garantizar máxima calidad técnica. Cada
                solicitud se revisa manualmente antes de activar un proyecto.
              </p>
              <ul className="space-y-2 pt-2 text-xs text-fg-muted">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                  Sin acceso ni exposición del motor propietario de Venom
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                  Panel privado de PRD, solicitudes de cambio y aprobaciones
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                  Mejoras continuas de seguridad y capacidades heredadas del laboratorio
                </li>
              </ul>
            </div>

            <div className="lg:col-span-7">
              <LeadRequestForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-fg-muted sm:px-6">
          <span>© {new Date().getFullYear()} EspadaWorks · by Isaac Espada</span>
          <div className="flex items-center gap-4">
            <Link href="/portal" className="hover:text-fg">
              Portal Clientes
            </Link>
            <Link href="/brain" className="hover:text-fg">
              Labs Brain
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
