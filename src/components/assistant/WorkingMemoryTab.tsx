/**
 * @file WorkingMemoryTab.tsx
 * @module assistant
 * @tags @tag:ui:component @tag:flow:living-brain
 * @summary Editor de Working Memory viva con protección de borradores sin guardar y creación de nuevas secciones.
 */
'use client';

import { Plus, Save } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import type { WorkingMemorySection } from '@/lib/brain/living-brain.client';

interface WorkingMemoryTabProps {
  sections: WorkingMemorySection[];
  drafts: Record<string, string>;
  dirtyKeys: Set<string>;
  busyKey: string | null;
  onDraftChange: (sectionKey: string, value: string) => void;
  onSaveSection: (sec: WorkingMemorySection) => void;
  onCreateSection: (payload: {
    section_key: string;
    title: string;
    content_md: string;
    is_permanent: boolean;
  }) => Promise<boolean>;
}

export function WorkingMemoryTab({
  sections,
  drafts,
  dirtyKeys,
  busyKey,
  onDraftChange,
  onSaveSection,
  onCreateSection,
}: WorkingMemoryTabProps) {
  const [creating, setCreating] = useState(false);
  const [newKey, setNewKey] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newPermanent, setNewPermanent] = useState(true);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    const cleanKey = newKey
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, '_')
      .replace(/^_+|_+$/g, '');
    if (cleanKey.length < 2 || !newTitle.trim() || !newContent.trim()) return;
    const ok = await onCreateSection({
      section_key: cleanKey,
      title: newTitle.trim(),
      content_md: newContent.trim(),
      is_permanent: newPermanent,
    });
    if (ok) {
      setNewKey('');
      setNewTitle('');
      setNewContent('');
      setCreating(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-fg-muted">
          Perfil estable inyectado al inicio de cada turno (Prompt Caching). Tus cambios sin guardar
          no se pierden al chatear.
        </p>
        <button
          type="button"
          onClick={() => setCreating((v) => !v)}
          className="inline-flex items-center gap-1 rounded-lg border border-border bg-bg px-2.5 py-1 text-xs font-medium text-fg hover:border-accent"
        >
          <Plus className="h-3.5 w-3.5" />
          {creating ? 'Cerrar' : 'Nueva sección'}
        </button>
      </div>

      {creating && (
        <form
          onSubmit={(e) => void handleCreate(e)}
          className="space-y-2 rounded-lg border border-accent/40 bg-accent/5 p-3"
        >
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              type="text"
              required
              placeholder="Clave (ej. pricing_rules)"
              value={newKey}
              onChange={(e) => setNewKey(e.target.value)}
              className="rounded-md border border-border bg-bg px-2.5 py-1.5 font-mono text-xs"
            />
            <input
              type="text"
              required
              placeholder="Título visible (ej. Reglas de precios)"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="rounded-md border border-border bg-bg px-2.5 py-1.5 text-xs"
            />
          </div>
          <textarea
            rows={2}
            required
            placeholder="Contenido conciso en Markdown..."
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            className="w-full rounded-md border border-border bg-bg px-2.5 py-1.5 text-xs"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-fg-muted">
              <input
                type="checkbox"
                checked={newPermanent}
                onChange={(e) => setNewPermanent(e.target.checked)}
                className="h-3.5 w-3.5 rounded accent-accent"
              />
              <span>Permanente (sin caducidad de 30 días)</span>
            </label>
            <ActionButton type="submit" loading={busyKey === '__create__'}>
              <Save className="h-3.5 w-3.5" />
              Crear sección
            </ActionButton>
          </div>
        </form>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        {sections.map((sec) => {
          const isDirty = dirtyKeys.has(sec.section_key);
          return (
            <div
              key={sec.section_key}
              className={`space-y-1.5 rounded-lg border bg-bg p-3 ${
                isDirty ? 'border-amber-500/50' : 'border-border'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-semibold">
                  {sec.title}
                  {isDirty && <span className="ml-1.5 text-[10px] text-amber-500">· sin guardar</span>}
                </div>
                <span className="font-mono text-[10px] text-fg-muted">
                  {sec.is_permanent ? 'permanente' : '30d'} · {sec.updated_by}
                </span>
              </div>
              <textarea
                rows={3}
                value={drafts[sec.section_key] ?? ''}
                onChange={(e) => onDraftChange(sec.section_key, e.target.value)}
                className="w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs leading-relaxed"
              />
              <div className="flex justify-end">
                <ActionButton
                  type="button"
                  variant={isDirty ? 'primary' : 'secondary'}
                  loading={busyKey === sec.section_key}
                  onClick={() => onSaveSection(sec)}
                >
                  <Save className="h-3 w-3" />
                  Guardar
                </ActionButton>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
