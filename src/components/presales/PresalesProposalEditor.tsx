/**
 * @file PresalesProposalEditor.tsx
 * @module presales
 * @tags @tag:ui:card @tag:flow:presales-editor @tag:data:presales_proposals
 * @summary Editor Owner de estimación pre-venta, rango económico privado/publicable y generador de maqueta visual.
 */
'use client';

import {
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Lock,
  Palette,
  Save,
  Trash2,
  Wrench,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import {
  presalesApi,
  type PresalesComplexity,
  type PresalesCurrency,
  type PresalesProposal,
} from '@/lib/brain/presales.client';
import { MockupPreviewFrame } from './MockupPreviewFrame';
import { PresalesShareBar } from './PresalesShareBar';

interface PresalesProposalEditorProps {
  proposal: PresalesProposal;
  leadLabel: string;
  onUpdated: (updated: PresalesProposal, notice: string) => void;
  onDeleted: (id: string) => void;
  onError: (message: string) => void;
}

export function PresalesProposalEditor({
  proposal,
  leadLabel,
  onUpdated,
  onDeleted,
  onError,
}: PresalesProposalEditorProps) {
  const [title, setTitle] = useState(proposal.title);
  const [complexity, setComplexity] = useState<PresalesComplexity>(proposal.complexity);
  const [weeksMin, setWeeksMin] = useState(String(proposal.estimated_weeks_min));
  const [weeksMax, setWeeksMax] = useState(String(proposal.estimated_weeks_max));
  const [currency, setCurrency] = useState<PresalesCurrency>(proposal.budget_currency);
  const [budgetMin, setBudgetMin] = useState(
    proposal.budget_min !== null ? String(proposal.budget_min) : '',
  );
  const [budgetMax, setBudgetMax] = useState(
    proposal.budget_max !== null ? String(proposal.budget_max) : '',
  );
  const [showBudget, setShowBudget] = useState(proposal.show_budget_to_client);
  const [estimationMd, setEstimationMd] = useState(proposal.estimation_md);
  const [ownerNotes, setOwnerNotes] = useState(proposal.owner_notes);
  const [designHint, setDesignHint] = useState('');
  const [hotfixText, setHotfixText] = useState('');

  const [saving, setSaving] = useState(false);
  const [generatingMockup, setGeneratingMockup] = useState(false);
  const [mockupStage, setMockupStage] = useState<string | null>(null);
  const [applyingHotfix, setApplyingHotfix] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [togglingShare, setTogglingShare] = useState(false);

  useEffect(() => {
    setTitle(proposal.title);
    setComplexity(proposal.complexity);
    setWeeksMin(String(proposal.estimated_weeks_min));
    setWeeksMax(String(proposal.estimated_weeks_max));
    setCurrency(proposal.budget_currency);
    setBudgetMin(proposal.budget_min !== null ? String(proposal.budget_min) : '');
    setBudgetMax(proposal.budget_max !== null ? String(proposal.budget_max) : '');
    setShowBudget(proposal.show_budget_to_client);
    setEstimationMd(proposal.estimation_md);
    setOwnerNotes(proposal.owner_notes);
  }, [proposal]);

  async function saveDraftChanges(): Promise<PresalesProposal | null> {
    setSaving(true);
    try {
      const updated = await presalesApi.updateProposal(proposal.id, {
        title: title.trim(),
        complexity,
        estimated_weeks_min: Math.max(1, Number(weeksMin) || 1),
        estimated_weeks_max: Math.max(1, Number(weeksMax) || 2),
        budget_currency: currency,
        budget_min: budgetMin.trim() === '' ? null : Number(budgetMin),
        budget_max: budgetMax.trim() === '' ? null : Number(budgetMax),
        show_budget_to_client: showBudget,
        estimation_md: estimationMd,
        owner_notes: ownerNotes,
      });
      onUpdated(updated, 'Cambios guardados.');
      return updated;
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error guardando la propuesta');
      return null;
    } finally {
      setSaving(false);
    }
  }

  async function handleGenerateMockup() {
    setGeneratingMockup(true);
    setMockupStage('Diseñando dirección creativa...');
    try {
      const updated = await presalesApi.generateMockup(proposal.id, designHint, setMockupStage);
      onUpdated(updated, 'Prototipo visual interactivo generado.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'No se pudo generar la maqueta visual');
    } finally {
      setGeneratingMockup(false);
      setMockupStage(null);
    }
  }

  async function handleApplyHotfix() {
    if (hotfixText.trim().length < 3) return;
    setApplyingHotfix(true);
    try {
      const updated = await presalesApi.applyMockupHotfix(proposal.id, hotfixText, setMockupStage);
      setHotfixText('');
      onUpdated(updated, 'Hotfix aplicado sobre la maqueta manteniendo el resto del diseño.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'No se pudo aplicar el hotfix');
    } finally {
      setApplyingHotfix(false);
      setMockupStage(null);
    }
  }

  async function handlePublishToggle() {
    setPublishing(true);
    try {
      const saved = await saveDraftChanges();
      if (!saved) return;
      if (proposal.status === 'published') {
        const reverted = await presalesApi.updateProposal(proposal.id, { status: 'draft' });
        onUpdated(reverted, 'Propuesta devuelta a borrador privado (oculta en /portal).');
      } else {
        const published = await presalesApi.publishProposal(proposal.id);
        onUpdated(
          published,
          published.show_budget_to_client
            ? 'Propuesta publicada en /portal (con rango económico visible).'
            : 'Propuesta publicada en /portal (rango económico oculto al cliente).',
        );
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error cambiando estado de publicación');
    } finally {
      setPublishing(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await presalesApi.deleteProposal(proposal.id);
      onDeleted(proposal.id);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error eliminando propuesta');
    } finally {
      setDeleting(false);
    }
  }

  async function handleToggleShare(enabled: boolean) {
    setTogglingShare(true);
    try {
      const updated = await presalesApi.toggleShareLink(proposal.id, enabled);
      onUpdated(
        updated,
        enabled
          ? 'Enlace compartible activado (listo para enviar por WhatsApp sin login).'
          : 'Enlace compartible revocado.',
      );
    } catch (err) {
      onError(err instanceof Error ? err.message : 'No se pudo actualizar el enlace compartible');
    } finally {
      setTogglingShare(false);
    }
  }

  return (
    <div className="space-y-5">
      <SurfaceCard className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge tone={proposal.status === 'published' ? 'success' : 'warning'}>
                {proposal.status === 'published' ? 'Publicada en /portal' : 'Borrador privado'}
              </StatusBadge>
              <StatusBadge tone="info">Complejidad {complexity}</StatusBadge>
              {proposal.llm_model && (
                <span className="font-mono text-[11px] text-fg-muted">{proposal.llm_model}</span>
              )}
            </div>
            <p className="mt-1 text-xs text-fg-muted">Solicitud: {leadLabel}</p>
            {proposal.source_website_url && (
              <a
                href={proposal.source_website_url}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-flex items-center gap-1 text-xs text-accent underline underline-offset-4"
              >
                Web original: {proposal.source_website_url}
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ActionButton variant="secondary" loading={saving} onClick={() => void saveDraftChanges()}>
              <Save className="h-3.5 w-3.5" />
              Guardar
            </ActionButton>
            <ActionButton variant="secondary" loading={generatingMockup} onClick={() => void handleGenerateMockup()}>
              <Palette className="h-3.5 w-3.5" />
              {generatingMockup ? (mockupStage || 'Generando...') : proposal.mockup_html ? 'Regenerar maqueta' : 'Generar maqueta'}
            </ActionButton>
            <ActionButton loading={publishing} onClick={() => void handlePublishToggle()}>
              <Globe className="h-3.5 w-3.5" />
              {proposal.status === 'published' ? 'Pasar a borrador' : 'Publicar en /portal'}
            </ActionButton>
            <button
              type="button"
              disabled={deleting}
              onClick={() => void handleDelete()}
              title="Eliminar propuesta"
              className="rounded-lg border border-border p-2 text-fg-muted hover:border-red-500/40 hover:text-red-500"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        <PresalesShareBar
          shareToken={proposal.share_token}
          loading={togglingShare}
          onToggleShare={(enabled) => void handleToggleShare(enabled)}
        />

        {/* Título, complejidad y semanas */}
        <div className="grid gap-3 sm:grid-cols-12">
          <div className="sm:col-span-6">
            <label className="mb-1 block text-xs font-medium text-fg-muted">Título propuesta</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-fg-muted">Complejidad</label>
            <select
              value={complexity}
              onChange={(e) => setComplexity(e.target.value as PresalesComplexity)}
              className="w-full rounded-lg border border-border bg-bg px-2.5 py-2 text-sm"
            >
              {(['S', 'M', 'L', 'XL'] as const).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-fg-muted">Sem. mín</label>
            <input
              type="number"
              min={1}
              value={weeksMin}
              onChange={(e) => setWeeksMin(e.target.value)}
              className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-fg-muted">Sem. máx</label>
            <input
              type="number"
              min={1}
              value={weeksMax}
              onChange={(e) => setWeeksMax(e.target.value)}
              className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* Rango económico PRIVADO por defecto */}
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold">
              {showBudget ? (
                <>
                  <Eye className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Rango orientativo (VISIBLE en /portal al publicar)</span>
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5 text-amber-500" />
                  <span>Rango orientativo PRIVADO (solo visible para ti)</span>
                </>
              )}
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={showBudget}
                onChange={(e) => setShowBudget(e.target.checked)}
                className="h-3.5 w-3.5 rounded accent-accent"
              />
              <span>Publicar rango de precio en la ficha del cliente</span>
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] text-fg-muted">Divisa</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as PresalesCurrency)}
                className="w-full rounded-lg border border-border bg-bg px-2.5 py-1.5 text-sm"
              >
                <option value="EUR">EUR (€)</option>
                <option value="USD">USD ($)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-fg-muted">Mínimo orientativo</label>
              <input
                type="number"
                min={0}
                step={100}
                value={budgetMin}
                onChange={(e) => setBudgetMin(e.target.value)}
                className="w-full rounded-lg border border-border bg-bg px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-fg-muted">Máximo orientativo</label>
              <input
                type="number"
                min={0}
                step={100}
                value={budgetMax}
                onChange={(e) => setBudgetMax(e.target.value)}
                className="w-full rounded-lg border border-border bg-bg px-3 py-1.5 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Estimación editable */}
        <div>
          <label className="mb-1 block text-xs font-medium text-fg-muted">
            Estimación técnica y fases (Markdown · visible al cliente si se publica)
          </label>
          <textarea
            rows={10}
            value={estimationMd}
            onChange={(e) => setEstimationMd(e.target.value)}
            className="w-full rounded-lg border border-border bg-bg px-3 py-2 font-mono text-xs leading-relaxed"
          />
        </div>

        {/* Indicaciones visuales opcionales para la maqueta */}
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border/80 bg-bg/60 p-2.5">
          <input
            type="text"
            value={designHint}
            onChange={(e) => setDesignHint(e.target.value)}
            placeholder="Dirección visual opcional para la maqueta (ej. modo oscuro vibrante con pósteres ilustrados y barra inferior móvil)..."
            className="flex-1 bg-transparent px-1.5 text-xs outline-none"
          />
          <ActionButton
            variant="secondary"
            loading={generatingMockup}
            onClick={() => void handleGenerateMockup()}
          >
            <Palette className="h-3.5 w-3.5" />
            {proposal.mockup_html ? 'Regenerar con este estilo' : 'Generar maqueta'}
          </ActionButton>
        </div>

        {/* Notas privadas Owner */}
        <div>
          <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-fg-muted">
            <EyeOff className="h-3.5 w-3.5" />
            Notas internas del Owner (NUNCA visibles al cliente)
          </label>
          <textarea
            rows={2}
            placeholder="Margen interno, observaciones de negociación, puntos a confirmar..."
            value={ownerNotes}
            onChange={(e) => setOwnerNotes(e.target.value)}
            className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-xs"
          />
        </div>
      </SurfaceCard>

      {proposal.mockup_html && (
        <SurfaceCard className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">Vista previa de la Maqueta Visual</h3>
            <span className="text-[11px] text-fg-muted">
              Los hotfixes editan solo lo que pidas sin perder el resto del diseño
            </span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleApplyHotfix();
            }}
            className="flex flex-wrap items-center gap-2 rounded-lg border border-accent/35 bg-accent/5 p-2.5"
          >
            <Wrench className="h-4 w-4 shrink-0 text-accent" />
            <input
              type="text"
              value={hotfixText}
              onChange={(e) => setHotfixText(e.target.value)}
              disabled={applyingHotfix}
              placeholder="Pedir hotfix sobre esta maqueta (ej. cambia a modo claro, añade a Shanks y cambia el botón a 'Siguiente Pirata')..."
              className="flex-1 bg-transparent px-1 text-xs outline-none"
            />
            <ActionButton type="submit" loading={applyingHotfix} disabled={hotfixText.trim().length < 3}>
              {applyingHotfix ? (mockupStage || 'Aplicando...') : 'Aplicar hotfix'}
            </ActionButton>
          </form>

          <MockupPreviewFrame html={proposal.mockup_html} title={title} />
        </SurfaceCard>
      )}
    </div>
  );
}
