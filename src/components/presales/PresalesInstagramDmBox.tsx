/**
 * @file PresalesInstagramDmBox.tsx
 * @module presales
 * @tags @tag:ui:card @tag:flow:presales-editor
 * @summary Tarjeta Owner para copiar en 1 clic el borrador de DM de Instagram con el enlace /preview inyectado.
 */
'use client';

import { Check, Copy, MessageCircle } from 'lucide-react';
import { useState } from 'react';

interface PresalesInstagramDmBoxProps {
  ownerNotes: string;
  shareToken: string | null;
}

const DM_BLOCK_RE = /=== BORRADOR DM INSTAGRAM ===\s*([\s\S]*?)\s*=== FIN DM INSTAGRAM ===/;

export function PresalesInstagramDmBox({ ownerNotes, shareToken }: PresalesInstagramDmBoxProps) {
  const [copied, setCopied] = useState(false);
  const match = ownerNotes.match(DM_BLOCK_RE);
  if (!match || !match[1]) return null;

  const previewUrl =
    shareToken && typeof window !== 'undefined'
      ? `${window.location.origin}/preview/${shareToken}`
      : shareToken
        ? `/preview/${shareToken}`
        : null;

  const resolvedDm = previewUrl
    ? match[1].trim().replace(/\[ENLACE_PREVIEW\]/g, previewUrl)
    : match[1].trim();

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(resolvedDm);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = resolvedDm;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      } finally {
        document.body.removeChild(ta);
      }
    }
  }

  return (
    <div className="space-y-2 rounded-xl border border-fuchsia-500/30 bg-fuchsia-500/5 px-3.5 py-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-semibold text-fuchsia-700 dark:text-fuchsia-300">
          <MessageCircle className="h-3.5 w-3.5" />
          Borrador DM para Instagram (solo Owner)
        </span>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1 rounded-lg border border-fuchsia-500/35 bg-surface px-2.5 py-1 text-xs font-medium hover:bg-surface-muted"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-500" /> DM copiado
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" /> Copiar DM
            </>
          )}
        </button>
      </div>
      <p className="whitespace-pre-line text-[11px] leading-relaxed text-fg">{resolvedDm}</p>
      {!previewUrl && (
        <p className="text-[10px] text-amber-700 dark:text-amber-300">
          Activa arriba «Crear enlace compartible» para sustituir automáticamente [ENLACE_PREVIEW] por tu link en vivo.
        </p>
      )}
    </div>
  );
}
