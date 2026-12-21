/**
 * @file ClientProjectAdminCard.tsx
 * @module clients
 * @tags @tag:ui:card @tag:flow:client-admin @tag:data:client_projects
 * @summary Ficha comercial ligera de un cliente contratado: servicio, estado, enlace a su instancia Venom HQ y accesos.
 */
'use client';

import { ChevronDown, ChevronUp, ExternalLink, Trash2, UserPlus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import { brainApi } from '@/lib/brain/brain.client';
import type { AdminClientProject, ClientProjectStatus } from '@/lib/brain/brain.schemas';

interface ClientProjectAdminCardProps {
  project: AdminClientProject;
  onChanged: (notice?: string) => Promise<void>;
}

export function ClientProjectAdminCard({ project, onChanged }: ClientProjectAdminCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [serviceName, setServiceName] = useState(project.service_name);
  const [status, setStatus] = useState<ClientProjectStatus>(project.status);
  const [venomVersion, setVenomVersion] = useState(project.venom_version);
  const [controlPanelUrl, setControlPanelUrl] = useState(project.control_panel_url ?? '');
  const [summary, setSummary] = useState(project.summary);
  const [memberEmail, setMemberEmail] = useState('');

  async function handleSave() {
    setBusy(true);
    setError(null);
    try {
      await brainApi.updateAdminClientProject(project.slug, {
        service_name: serviceName.trim() || 'Venom Gestionado',
        status,
        venom_version: venomVersion.trim() || 'v1.0',
        control_panel_url: controlPanelUrl.trim() || null,
        summary: summary.trim(),
      });
      await onChanged(`Ficha comercial de ${project.name} actualizada.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error guardando ficha');
    } finally {
      setBusy(false);
    }
  }

  async function handleAddMember(e: FormEvent) {
    e.preventDefault();
    if (!memberEmail.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const member = await brainApi.addClientProjectMember(project.slug, {
        email: memberEmail.trim(),
      });
      setMemberEmail('');
      await onChanged(
        member.invited
          ? `Cuenta creada e invitación enviada automáticamente a ${member.email} (vinculado a ${project.name}).`
          : `Acceso de cliente añadido a ${project.name}.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo dar acceso al cliente');
    } finally {
      setBusy(false);
    }
  }

  async function handleRemoveMember(memberId: string) {
    setBusy(true);
    setError(null);
    try {
      await brainApi.removeClientProjectMember(memberId);
      await onChanged('Acceso retirado.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo quitar el miembro');
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    setBusy(true);
    setError(null);
    try {
      await brainApi.deleteAdminClientProject(project.slug);
      await onChanged(`Ficha de ${project.name} eliminada.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo eliminar la ficha');
    } finally {
      setBusy(false);
    }
  }

  return (
    <SurfaceCard className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold">{project.name}</h3>
            <StatusBadge tone={project.status === 'active' ? 'success' : 'neutral'}>
              {project.status}
            </StatusBadge>
            <StatusBadge tone="info">
              {project.service_name} · {project.venom_version}
            </StatusBadge>
            {project.client_company && <StatusBadge>{project.client_company}</StatusBadge>}
          </div>
          {project.summary && <p className="mt-1 text-xs text-fg-muted">{project.summary}</p>}
          <div className="mt-1 font-mono text-[11px] text-fg-muted">
            Accesos portal: {project.members.length} · Panel Venom:{' '}
            {project.control_panel_url ?? 'pendiente de enlazar'}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {project.control_panel_url && (
            <a
              href={project.control_panel_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-surface-muted"
            >
              Abrir Panel Venom
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          <ActionButton variant="secondary" onClick={() => setExpanded((v) => !v)}>
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            Editar ficha
          </ActionButton>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {expanded && (
        <div className="space-y-5 border-t border-border pt-4">
          <div className="grid gap-3 sm:grid-cols-12">
            <div className="sm:col-span-4">
              <label className="mb-1 block text-xs text-fg-muted">Servicio contratado</label>
              <input
                type="text"
                value={serviceName}
                onChange={(e) => setServiceName(e.target.value)}
                className="w-full rounded-lg border border-border bg-bg px-3 py-1.5 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs text-fg-muted">Versión</label>
              <input
                type="text"
                value={venomVersion}
                onChange={(e) => setVenomVersion(e.target.value)}
                className="w-full rounded-lg border border-border bg-bg px-3 py-1.5 font-mono text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs text-fg-muted">Estado</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ClientProjectStatus)}
                className="w-full rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs"
              >
                <option value="onboarding">onboarding</option>
                <option value="active">active</option>
                <option value="paused">paused</option>
                <option value="archived">archived</option>
              </select>
            </div>
            <div className="sm:col-span-4">
              <label className="mb-1 block text-xs text-fg-muted">
                URL Panel de Control Venom HQ
              </label>
              <input
                type="url"
                placeholder="https://gordite.venom.isakespadalabs.com"
                value={controlPanelUrl}
                onChange={(e) => setControlPanelUrl(e.target.value)}
                className="w-full rounded-lg border border-border bg-bg px-3 py-1.5 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-fg-muted">Resumen comercial breve</label>
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full rounded-lg border border-border bg-bg px-3 py-1.5 text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <ActionButton variant="primary" loading={busy} onClick={() => void handleSave()}>
              Guardar cambios
            </ActionButton>
            <ActionButton variant="danger" loading={busy} onClick={() => void handleDelete()}>
              <Trash2 className="h-3.5 w-3.5" />
              Eliminar ficha
            </ActionButton>
          </div>

          <div className="space-y-2.5 border-t border-border pt-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
              Usuarios cliente con acceso a esta tarjeta en /portal ({project.members.length})
            </h4>
            <div className="flex flex-wrap gap-2">
              {project.members.map((m) => (
                <span
                  key={m.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-bg px-3 py-1 text-xs"
                >
                  {m.email}
                  <button
                    type="button"
                    onClick={() => void handleRemoveMember(m.id)}
                    className="text-fg-muted hover:text-red-500"
                    aria-label="Quitar acceso"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <form onSubmit={(e) => void handleAddMember(e)} className="flex flex-wrap gap-2">
              <input
                type="email"
                required
                placeholder="correo-cliente@empresa.com (registrado en Supabase Auth)"
                value={memberEmail}
                onChange={(e) => setMemberEmail(e.target.value)}
                className="min-w-[260px] flex-1 rounded-lg border border-border bg-bg px-3 py-1.5 text-xs"
              />
              <ActionButton type="submit" variant="secondary" loading={busy}>
                <UserPlus className="h-3.5 w-3.5" />
                Dar acceso a /portal
              </ActionButton>
            </form>
          </div>
        </div>
      )}
    </SurfaceCard>
  );
}
