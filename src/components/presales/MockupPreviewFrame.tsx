/**
 * @file MockupPreviewFrame.tsx
 * @module presales
 * @tags @tag:ui:component @tag:flow:presales-mockup
 * @summary Visor sandboxed con selector Escritorio/Móvil y pantalla completa para maquetas visuales sin funcionalidad.
 */
'use client';

import { Maximize2, Monitor, Smartphone, X } from 'lucide-react';
import { useMemo, useState } from 'react';

const IFRAME_NAV_GUARD = `<script>(function(){if(window.__labsNavGuard)return;window.__labsNavGuard=true;document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;if(!a)return;var h=a.getAttribute('href')||'';if(!e.defaultPrevented){e.preventDefault();if(h.length>1&&h.charAt(0)==='#'){var el=document.getElementById(h.slice(1));if(el)el.scrollIntoView({behavior:'smooth'});}}},false);document.addEventListener('submit',function(e){e.preventDefault();},false);})();</script>`;

function injectNavGuard(rawHtml: string): string {
  if (rawHtml.includes('__labsNavGuard')) return rawHtml;
  if (/<\/head>/i.test(rawHtml)) {
    return rawHtml.replace(/<\/head>/i, `${IFRAME_NAV_GUARD}</head>`);
  }
  return `${IFRAME_NAV_GUARD}${rawHtml}`;
}

interface MockupPreviewFrameProps {
  html: string;
  title?: string;
}

export function MockupPreviewFrame({ html, title }: MockupPreviewFrameProps) {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [fullscreen, setFullscreen] = useState(false);
  const guardedHtml = useMemo(() => (html.trim() ? injectNavGuard(html) : ''), [html]);

  if (!guardedHtml) {
    return null;
  }

  const frameClass =
    viewport === 'mobile'
      ? 'mx-auto h-[720px] w-[400px] max-w-full rounded-2xl border-2 border-border bg-white shadow-lg'
      : 'h-[620px] w-full rounded-xl border border-border bg-white';

  return (
    <>
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-fg-muted">
            Maqueta visual interactiva (sin backend ni datos reales · sandbox aislado)
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs transition ${
                viewport === 'desktop'
                  ? 'border-accent bg-accent/10 font-medium text-fg'
                  : 'border-border bg-bg text-fg-muted hover:text-fg'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              Escritorio
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs transition ${
                viewport === 'mobile'
                  ? 'border-accent bg-accent/10 font-medium text-fg'
                  : 'border-border bg-bg text-fg-muted hover:text-fg'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              Móvil
            </button>
            <button
              type="button"
              onClick={() => setFullscreen(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-bg px-2.5 py-1 text-xs text-fg-muted hover:text-fg"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              Ampliar
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl bg-surface-muted/50 p-2">
          <iframe
            title={title || 'Maqueta visual de EspadaWorks'}
            srcDoc={guardedHtml}
            sandbox="allow-scripts"
            referrerPolicy="no-referrer"
            className={frameClass}
          />
        </div>
      </div>

      {fullscreen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/80 p-4 backdrop-blur-sm">
          <div className="mb-3 flex items-center justify-between text-white">
            <span className="text-sm font-medium">
              {title || 'Maqueta visual interactiva'} · EspadaWorks
            </span>
            <button
              type="button"
              onClick={() => setFullscreen(false)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs hover:bg-white/20"
            >
              <X className="h-4 w-4" />
              Cerrar
            </button>
          </div>
          <iframe
            title={title || 'Maqueta visual pantalla completa'}
            srcDoc={guardedHtml}
            sandbox="allow-scripts"
            referrerPolicy="no-referrer"
            className="h-full w-full flex-1 rounded-xl border border-white/15 bg-white"
          />
        </div>
      )}
    </>
  );
}
