/**
 * @file LeadRequestForm.tsx
 * @module public
 * @tags @tag:ui:component @tag:flow:lead-intake @tag:data:client_leads
 * @summary Formulario autenticado de solicitud de acceso a Venom con email bloqueado al usuario registrado.
 */
'use client';

import { ArrowRight, CheckCircle2, FileText, Lock, Send, Upload, UserPlus } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { brainApi } from '@/lib/brain/brain.client';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';

export function LeadRequestForm() {
  const [authEmail, setAuthEmail] = useState<string | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [techStack, setTechStack] = useState('');
  const [message, setMessage] = useState('');
  const [briefMd, setBriefMd] = useState('');
  const [showBrief, setShowBrief] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const supabase = createBrowserSupabaseClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        setAuthEmail(user?.email ?? null);
        const metaName =
          typeof user?.user_metadata?.full_name === 'string'
            ? user.user_metadata.full_name
            : '';
        if (metaName) setFullName((prev) => prev || metaName);
      } catch {
        setAuthEmail(null);
      } finally {
        setCheckingAuth(false);
      }
    })();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!authEmail) return;
    setSubmitting(true);
    setError(null);
    try {
      await brainApi.submitPublicLead({
        full_name: fullName.trim(),
        company_or_project: company.trim(),
        tech_stack: techStack.trim(),
        message: message.trim(),
        brief_md: briefMd.trim(),
      });
      setSubmitted(true);
      setCompany('');
      setTechStack('');
      setMessage('');
      setBriefMd('');
      setShowBrief(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo enviar la solicitud');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleBriefFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 200_000) {
      setError('El archivo de brief debe pesar menos de 200 KB (.txt o .md).');
      return;
    }
    const text = await file.text();
    setBriefMd(text.slice(0, 20000));
    setShowBrief(true);
    setError(null);
  }

  if (checkingAuth) {
    return <div className="py-6 text-xs text-fg-muted">Comprobando sesión...</div>;
  }

  if (!authEmail) {
    return (
      <div className="rounded-xl border border-border bg-bg p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Lock className="h-4 w-4 text-fg-muted" />
          Crea tu cuenta para enviar una solicitud
        </div>
        <p className="text-xs leading-relaxed text-fg-muted">
          Para evitar spam y que puedas seguir en tiempo real el estado de tu solicitud en tu
          Portal de Cliente, necesitas iniciar sesión o registrarte primero.
        </p>
        <div className="flex flex-wrap gap-2.5 pt-1">
          <Link
            href="/login?mode=signup&next=/#solicitar"
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-accent-fg transition hover:opacity-90"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Crear cuenta gratis
          </Link>
          <Link
            href="/login?next=/#solicitar"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-4 py-2 text-xs font-medium transition hover:bg-surface-muted"
          >
            Iniciar sesión
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-sm space-y-3">
        <div className="flex items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="h-5 w-5" />
          Solicitud registrada en tu cuenta
        </div>
        <p className="text-xs text-fg-muted">
          La hemos vinculado a <strong className="text-fg">{authEmail}</strong>. Puedes seguir su
          estado en tiempo real desde tu Portal de Cliente.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            href="/portal"
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-medium text-accent-fg"
          >
            Ver estado en mi Portal
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="text-xs font-medium underline underline-offset-4"
          >
            Enviar otra solicitud
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-fg-muted">Nombre completo *</label>
          <input
            type="text"
            required
            placeholder="Tu nombre"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-fg-muted">
            Correo de tu cuenta (verificado)
          </label>
          <input
            type="email"
            readOnly
            disabled
            value={authEmail}
            className="w-full cursor-not-allowed rounded-lg border border-border bg-surface-muted/70 px-3 py-2 font-mono text-xs text-fg-muted"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-fg-muted">
            Empresa o producto
          </label>
          <input
            type="text"
            placeholder="Nombre de tu app / startup"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-fg-muted">
            Stack actual aproximado
          </label>
          <input
            type="text"
            placeholder="Next.js, React Native, Supabase, Node..."
            value={techStack}
            onChange={(e) => setTechStack(e.target.value)}
            className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-fg-muted">
          Qué quieres construir o acelerar con Venom *
        </label>
        <textarea
          required
          minLength={10}
          rows={4}
          placeholder="Cuéntanos brevemente tu producto, ritmo de entregas esperado y principales retos..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </div>

      <div className="rounded-lg border border-border/80 bg-surface/60 p-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowBrief((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-fg hover:text-accent"
          >
            <FileText className="h-3.5 w-3.5" />
            {showBrief
              ? 'Ocultar documentación / brief opcional'
              : '+ Adjuntar brief o requisitos del proyecto (opcional)'}
          </button>
          <label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-bg px-2.5 py-1 text-[11px] font-medium text-fg-muted hover:text-fg">
            <Upload className="h-3 w-3" />
            Cargar .md / .txt
            <input
              type="file"
              accept=".md,.txt,text/markdown,text/plain"
              onChange={(e) => void handleBriefFileChange(e)}
              className="hidden"
            />
          </label>
        </div>
        {showBrief && (
          <textarea
            rows={5}
            maxLength={20000}
            placeholder="Pega aquí requisitos funcionales, pantallas deseadas, usuarios o alcance aproximado para ayudarnos a preparar una estimación y maqueta visual..."
            value={briefMd}
            onChange={(e) => setBriefMd(e.target.value)}
            className="w-full rounded-lg border border-border bg-bg px-3 py-2 font-mono text-xs outline-none focus:border-accent"
          />
        )}
      </div>

      <ActionButton type="submit" loading={submitting} className="w-full sm:w-auto">
        <Send className="h-4 w-4" />
        Enviar solicitud
      </ActionButton>
    </form>
  );
}
