/**
 * @file PresalesShareBar.tsx
 * @module presales
 * @tags @tag:ui:card @tag:flow:presales-share @tag:data:presales_proposals
 * @summary Barra Owner para crear, copiar para WhatsApp, abrir y revocar enlaces de presentación /preview/[token].
 */
'use client';

import { Check, Copy, ExternalLink, Link2, Unlink } from 'lucide-react';
import { useState } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';

interface PresalesShareBarProps {
  shareToken: string | null;
  loading: boolean;
  onToggleShare: (enabled: boolean) => void;
}

export function PresalesShareBar({ shareToken, loading, onToggleShare }: PresalesShareBarProps) {
  const [copied, setCopied] = useState(false);

  const shareUrl =
    shareToken && typeof window !== 'undefined'
      ? `${window.location.origin}/preview/${shareToken}`
      : shareToken
        ? `/preview/${shareToken}`
        : null;

  async function handleCopy() {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-bg/70 px-3.5 py-2.5 text-xs">
      {shareUrl ? (
        <>
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <Link2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
            <span className="truncate font-mono text-[11px] text-fg">{shareUrl}</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1 text-xs font-medium hover:bg-surface-muted"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> Copiado
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" /> Copiar para WhatsApp
                </>
              )}
            </button>
            <a
              href={`/preview/${shareToken}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1 text-xs font-medium hover:bg-surface-muted"
            >
              Abrir
              <ExternalLink className="h-3 w-3" />
            </a>
            <button
              type="button"
              disabled={loading}
              onClick={() => onToggleShare(false)}
              className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs text-fg-muted hover:border-red-500/40 hover:text-red-500"
            >
              <Unlink className="h-3 w-3" />
              Revocar
            </button>
          </div>
        </>
      ) : (
        <>
          <span className="text-fg-muted">
            Enlace de presentación sin login (ideal para enseñar la maqueta por WhatsApp):
          </span>
          <ActionButton
            variant="secondary"
            loading={loading}
            onClick={() => onToggleShare(true)}
          >
            <Link2 className="h-3.5 w-3.5" />
            Crear enlace compartible
          </ActionButton>
        </>
      )}
    </div>
  );
}
