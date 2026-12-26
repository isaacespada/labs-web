/**
 * @file PresalesInstagramForm.tsx
 * @module presales
 * @tags @tag:ui:component @tag:flow:presales-studio
 * @summary Formulario híbrido de prospección Instagram (Vía A: capturas Vision 0 € + Vía B: @usuario vía Apify).
 */
'use client';

import { Camera, ImagePlus, Sparkles, X } from 'lucide-react';
import { useState, type ChangeEvent, type ClipboardEvent, type FormEvent } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import type {
  PresalesAsyncTask,
  PresalesCurrency,
  PresalesInstagramScreenshot,
  PresalesQualityTier,
} from '@/lib/brain/presales.client';
import { PresalesTierSelector } from './PresalesTierSelector';

interface ScreenshotItem extends PresalesInstagramScreenshot {
  id: string;
  previewUrl: string;
  name: string;
}

export interface InstagramFormSubmitPayload {
  instagram_input: string;
  screenshots: PresalesInstagramScreenshot[];
  owner_note: string;
}

interface PresalesInstagramFormProps {
  apifyConfigured: boolean;
  currency: PresalesCurrency;
  qualityTier: PresalesQualityTier;
  autoGenerateMockup: boolean;
  generating: boolean;
  activeTask: PresalesAsyncTask | null;
  onCurrencyChange: (v: PresalesCurrency) => void;
  onQualityTierChange: (v: PresalesQualityTier) => void;
  onAutoGenerateMockupChange: (v: boolean) => void;
  onSubmitPayload: (payload: InstagramFormSubmitPayload) => Promise<boolean>;
  onError: (msg: string) => void;
}

async function compressImageFile(file: File): Promise<ScreenshotItem> {
  if (!/^image\/(?:jpeg|png|webp)$/i.test(file.type)) {
    throw new Error('Usa imágenes JPG, PNG o WebP.');
  }
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Imagen no válida o dañada.'));
    el.src = dataUrl;
  });

  const maxDim = 1400;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height, 1));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No se pudo preparar la captura.');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const outDataUrl = canvas.toDataURL('image/jpeg', 0.84);
  const base64 = outDataUrl.replace(/^data:image\/jpeg;base64,/, '');
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    data_base64: base64,
    mime_type: 'image/jpeg',
    previewUrl: outDataUrl,
    name: file.name || 'captura.jpg',
  };
}

export function PresalesInstagramForm({
  apifyConfigured,
  currency,
  qualityTier,
  autoGenerateMockup,
  generating,
  activeTask,
  onCurrencyChange,
  onQualityTierChange,
  onAutoGenerateMockupChange,
  onSubmitPayload,
  onError,
}: PresalesInstagramFormProps) {
  const [instagramInput, setInstagramInput] = useState('');
  const [ownerNote, setOwnerNote] = useState('');
  const [screenshots, setScreenshots] = useState<ScreenshotItem[]>([]);
  const isRunning = generating || activeTask?.kind === 'from_instagram';

  async function addFiles(files: FileList | File[]) {
    const list = Array.from(files).slice(0, Math.max(0, 3 - screenshots.length));
    if (list.length === 0) return;
    try {
      const processed = await Promise.all(list.map(compressImageFile));
      setScreenshots((prev) => [...prev, ...processed].slice(0, 3));
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error procesando la captura.');
    }
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    if (e.target.files?.length) void addFiles(e.target.files);
    e.target.value = '';
  }

  function handlePaste(e: ClipboardEvent<HTMLFormElement>) {
    const imageFiles = Array.from(e.clipboardData.items)
      .filter((item) => item.type.startsWith('image/'))
      .map((item) => item.getAsFile())
      .filter((f): f is File => Boolean(f));
    if (imageFiles.length > 0) {
      e.preventDefault();
      void addFiles(imageFiles);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (activeTask) return;
    const ok = await onSubmitPayload({
      instagram_input: instagramInput.trim(),
      screenshots: screenshots.map(({ data_base64, mime_type }) => ({ data_base64, mime_type })),
      owner_note: ownerNote.trim(),
    });
    if (ok) {
      setInstagramInput('');
      setOwnerNote('');
      setScreenshots([]);
    }
  }

  const canSubmit =
    !activeTask &&
    (instagramInput.trim().length >= 2 || screenshots.length > 0 || ownerNote.trim().length >= 15);

  return (
    <form onSubmit={(e) => void handleSubmit(e)} onPaste={handlePaste} className="space-y-3">
      <div className="flex flex-wrap gap-1.5 text-[10px]">
        <span className="rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 font-medium text-emerald-700 dark:text-emerald-300">
          Vía A · Capturas Vision (0 €): Activa
        </span>
        <span
          className={`rounded-full border px-2 py-0.5 font-medium ${
            apifyConfigured
              ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              : 'border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300'
          }`}
        >
          Vía B · Apify @usuario: {apifyConfigured ? 'Activa' : 'Sin APIFY_API_TOKEN'}
        </span>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-fg-muted">
          @usuario o URL de Instagram {apifyConfigured ? '(Vía B automática)' : '(opcional con captura)'}
        </label>
        <input
          type="text"
          placeholder="@lacereriadecor o https://instagram.com/lacereriadecor"
          value={instagramInput}
          onChange={(e) => setInstagramInput(e.target.value)}
          className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-xs"
        />
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between">
          <label className="inline-flex items-center gap-1 text-xs font-medium text-fg-muted">
            <Camera className="h-3.5 w-3.5" />
            Capturas del perfil (1–3 · Vía A Vision)
          </label>
          <span className="text-[10px] text-fg-muted">También puedes pegar con Ctrl+V</span>
        </div>
        <label className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border bg-bg/60 px-3 py-3 text-center text-[11px] text-fg-muted hover:border-accent/60 hover:text-fg">
          <ImagePlus className="h-4 w-4 text-accent" />
          <span>
            {screenshots.length >= 3
              ? 'Máximo 3 capturas cargadas'
              : 'Subir capturas de bio + grid (JPG, PNG, WebP)'}
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={screenshots.length >= 3 || Boolean(activeTask)}
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
        {screenshots.length > 0 && (
          <div className="mt-2 grid grid-cols-3 gap-2">
            {screenshots.map((shot) => (
              <div
                key={shot.id}
                className="group relative overflow-hidden rounded-lg border border-border bg-bg"
              >
                <img
                  src={shot.previewUrl}
                  alt={shot.name}
                  className="h-20 w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setScreenshots((prev) => prev.filter((s) => s.id !== shot.id))}
                  title="Quitar captura"
                  className="absolute right-1 top-1 rounded-full bg-black/70 p-0.5 text-white hover:bg-red-600"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-fg-muted">
          Bio o contexto comercial opcional
        </label>
        <textarea
          rows={2}
          placeholder="Ej. Clínica estética en Madrid sin web propia, 15k seguidores, queremos proponer primera web + reservas online..."
          value={ownerNote}
          onChange={(e) => setOwnerNote(e.target.value)}
          className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-xs"
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-[11px] text-fg-muted">Divisa rango</label>
          <select
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value as PresalesCurrency)}
            className="w-full rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs"
          >
            <option value="EUR">EUR (€)</option>
            <option value="USD">USD ($)</option>
          </select>
        </div>
        <label className="flex cursor-pointer items-center gap-1.5 pt-4 text-[11px] text-fg-muted">
          <input
            type="checkbox"
            checked={autoGenerateMockup}
            onChange={(e) => onAutoGenerateMockupChange(e.target.checked)}
            className="h-3.5 w-3.5 rounded accent-accent"
          />
          <span>Crear maqueta ya</span>
        </label>
      </div>

      <PresalesTierSelector
        value={qualityTier}
        onChange={onQualityTierChange}
        disabled={Boolean(activeTask)}
      />

      <ActionButton type="submit" loading={isRunning} disabled={!canSubmit} className="w-full">
        <Sparkles className="h-4 w-4" />
        {isRunning
          ? activeTask?.stage || 'Analizando Instagram...'
          : `${autoGenerateMockup ? 'Analizar Instagram y crear maqueta' : 'Analizar Instagram y estimar'} (Tier ${qualityTier})`}
      </ActionButton>
    </form>
  );
}
