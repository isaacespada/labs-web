/**
 * @file RadarSourcesCard.tsx
 * @module radar
 * @tags @tag:ui:card @tag:flow:radar-sources @tag:data:radar_sources
 * @summary Gestión CRUD de fuentes del Radar (RSS, GitHub Releases) y simulador manual de newsletters.
 */
'use client';

import { Mail, Pause, Play, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import { brainApi } from '@/lib/brain/brain.client';
import type { RadarSource } from '@/lib/brain/brain.schemas';

interface RadarSourcesCardProps {
  sources: RadarSource[];
  onChanged: () => Promise<void>;
}

export function RadarSourcesCard({ sources, onChanged }: RadarSourcesCardProps) {
  const [name, setName] = useState('');
  const [kind, setKind] = useState<'rss' | 'github_releases'>('rss');
  const [urlOrSender, setUrlOrSender] = useState('');
  const [intervalMinutes, setIntervalMinutes] = useState('180');
  const [adding, setAdding] = useState(false);

  const [emailFrom, setEmailFrom] = useState('newsletter@example.com');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailUrl, setEmailUrl] = useState('');
  const [emailText, setEmailText] = useState('');
  const [simulating, setSimulating] = useState(false);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAddSource(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !urlOrSender.trim()) return;
    setAdding(true);
    setError(null);
    setFeedback(null);
    try {
      const parsedInterval = Math.min(1440, Math.max(15, Number.parseInt(intervalMinutes, 10) || 180));
      await brainApi.createRadarSource({
        name: name.trim(),
        kind,
        url_or_sender: urlOrSender.trim(),
        poll_interval_minutes: parsedInterval,
      });
      setName('');
      setUrlOrSender('');
      setFeedback('Fuente añadida al Radar.');
      await onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear la fuente');
    } finally {
      setAdding(false);
    }
  }

  async function handleToggle(source: RadarSource) {
    setBusyId(source.id);
    setError(null);
    try {
      await brainApi.updateRadarSource(source.id, { is_active: !source.is_active });
      await onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar la fuente');
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(source: RadarSource) {
    setBusyId(source.id);
    setError(null);
    try {
      await brainApi.deleteRadarSource(source.id);
      await onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo eliminar la fuente');
    } finally {
      setBusyId(null);
    }
  }

  async function handleSimulateEmail(e: FormEvent) {
    e.preventDefault();
    if (!emailSubject.trim() || !emailText.trim()) return;
    setSimulating(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await brainApi.simulateRadarEmail({
        from: emailFrom.trim() || 'newsletter@local.test',
        subject: emailSubject.trim(),
        text: emailText.trim(),
        ...(emailUrl.trim() ? { url: emailUrl.trim() } : {}),
      });
      setEmailSubject('');
      setEmailUrl('');
      setEmailText('');
      setFeedback(
        res.deduplicated
          ? 'La newsletter ya existía en el Radar (deduplicada automáticamente).'
          : 'Newsletter encolada para triaje automático Free-First. Revisa la pestaña Señal en unos segundos.',
      );
      await onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error simulando newsletter');
    } finally {
      setSimulating(false);
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <SurfaceCard className="border-red-500/30 bg-red-500/5 py-3 text-xs text-red-600 dark:text-red-400">
          {error}
        </SurfaceCard>
      )}
      {feedback && (
        <SurfaceCard className="border-emerald-500/30 bg-emerald-500/5 py-3 text-xs text-emerald-700 dark:text-emerald-400">
          {feedback}
        </SurfaceCard>
      )}

      <SurfaceCard className="space-y-4">
        <div>
          <h2 className="text-base font-semibold">Fuentes vigiladas ({sources.length})</h2>
          <p className="mt-1 text-xs text-fg-muted">
            Todas son 100% editables. Puedes pausar, eliminar o añadir cualquier RSS / Atom / GitHub
            Releases.
          </p>
        </div>

        <div className="divide-y divide-border rounded-lg border border-border">
          {sources.map((src) => (
            <div
              key={src.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{src.name}</span>
                  <StatusBadge tone={src.is_active ? 'success' : 'neutral'}>
                    {src.is_active ? 'Activa' : 'Pausada'}
                  </StatusBadge>
                  <StatusBadge>{src.kind}</StatusBadge>
                  <span className="font-mono text-[11px] text-fg-muted">
                    cada {src.poll_interval_minutes} min
                  </span>
                </div>
                <div className="mt-1 truncate font-mono text-xs text-fg-muted">
                  {src.url_or_sender}
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-fg-muted">
                  Último escaneo:{' '}
                  {src.last_polled_at
                    ? new Date(src.last_polled_at).toLocaleString('es-ES', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : 'nunca'}
                </div>
                {src.last_error && (
                  <div className="mt-1 text-xs text-red-600 dark:text-red-400">
                    Último error: {src.last_error}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <ActionButton
                  variant="secondary"
                  loading={busyId === src.id}
                  onClick={() => void handleToggle(src)}
                >
                  {src.is_active ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {src.is_active ? 'Pausar' : 'Activar'}
                </ActionButton>
                <ActionButton
                  variant="danger"
                  loading={busyId === src.id}
                  onClick={() => void handleDelete(src)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </ActionButton>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={(e) => void handleAddSource(e)} className="grid gap-3 pt-2 md:grid-cols-12">
          <input
            type="text"
            required
            placeholder="Nombre (ej. Anthropic News)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-lg border border-border bg-bg px-3 py-2 text-sm md:col-span-3"
          />
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as 'rss' | 'github_releases')}
            className="rounded-lg border border-border bg-bg px-3 py-2 text-sm md:col-span-2"
          >
            <option value="rss">RSS / Atom</option>
            <option value="github_releases">GitHub Releases</option>
          </select>
          <input
            type="url"
            required
            placeholder="https://.../feed.xml o .../releases.atom"
            value={urlOrSender}
            onChange={(e) => setUrlOrSender(e.target.value)}
            className="rounded-lg border border-border bg-bg px-3 py-2 text-sm md:col-span-4"
          />
          <input
            type="text"
            inputMode="numeric"
            placeholder="Min"
            value={intervalMinutes}
            onChange={(e) => setIntervalMinutes(e.target.value.replace(/[^0-9]/g, ''))}
            className="rounded-lg border border-border bg-bg px-3 py-2 text-sm md:col-span-1"
          />
          <div className="md:col-span-2">
            <ActionButton type="submit" loading={adding} className="w-full">
              <Plus className="h-4 w-4" />
              Añadir
            </ActionButton>
          </div>
        </form>
      </SurfaceCard>

      <SurfaceCard className="space-y-4">
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 text-fg-muted" />
          <h2 className="text-base font-semibold">Ingestar / Simular Newsletter</h2>
        </div>
        <p className="text-xs text-fg-muted">
          Mientras configuras tu dominio propio y Cloudflare Email Routing (
          <code className="font-mono">radar@tudominio</code>), puedes pegar aquí cualquier
          newsletter para probar exactamente el mismo pipeline de deduplicación y triaje 24/7.
        </p>

        <form onSubmit={(e) => void handleSimulateEmail(e)} className="space-y-3">
          <div className="grid gap-3 md:grid-cols-3">
            <input
              type="text"
              required
              placeholder="Remitente (ej. google-ai@news.com)"
              value={emailFrom}
              onChange={(e) => setEmailFrom(e.target.value)}
              className="rounded-lg border border-border bg-bg px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Asunto de la newsletter"
              value={emailSubject}
              onChange={(e) => setEmailSubject(e.target.value)}
              className="rounded-lg border border-border bg-bg px-3 py-2 text-sm"
            />
            <input
              type="url"
              placeholder="URL opcional del anuncio (para profundizar)"
              value={emailUrl}
              onChange={(e) => setEmailUrl(e.target.value)}
              className="rounded-lg border border-border bg-bg px-3 py-2 text-sm"
            />
          </div>
          <textarea
            required
            rows={4}
            placeholder="Pega aquí el contenido o resumen de la newsletter..."
            value={emailText}
            onChange={(e) => setEmailText(e.target.value)}
            className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm"
          />
          <ActionButton type="submit" loading={simulating}>
            <Mail className="h-4 w-4" />
            Enviar al triaje del Radar
          </ActionButton>
        </form>
      </SurfaceCard>
    </div>
  );
}
