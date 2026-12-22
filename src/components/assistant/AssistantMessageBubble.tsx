/**
 * @file AssistantMessageBubble.tsx
 * @module assistant
 * @summary Burbuja de mensaje del chat con Cerebro Vivo: muestra trazas, opciones dinámicas y Reply.
 */
'use client';

import { Bot, Mic, Reply, Terminal, Volume2, VolumeX } from 'lucide-react';
import type { AssistantMessage } from '@/lib/brain/assistant.client';

interface DisplayOption {
  label: string;
  kind: 'approve_action' | 'reject_action' | 'follow_up';
  actionId?: string;
  legacyPrompt?: string;
}

function parseMessageOptions(actionTaken: Record<string, unknown> | null): DisplayOption[] {
  if (!actionTaken) return [];
  if (Array.isArray(actionTaken.options)) {
    const out: DisplayOption[] = [];
    for (const raw of actionTaken.options) {
      if (!raw || typeof raw !== 'object') continue;
      const rec = raw as Record<string, unknown>;
      const label = typeof rec.label === 'string' ? rec.label.trim() : '';
      const kind = rec.kind;
      if (
        label &&
        (kind === 'approve_action' || kind === 'reject_action' || kind === 'follow_up')
      ) {
        out.push({
          label,
          kind,
          actionId: typeof rec.action_id === 'string' ? rec.action_id : undefined,
        });
      }
    }
    return out;
  }
  if (Array.isArray(actionTaken.quickButtons)) {
    const out: DisplayOption[] = [];
    for (const raw of actionTaken.quickButtons) {
      if (!raw || typeof raw !== 'object') continue;
      const rec = raw as Record<string, unknown>;
      if (typeof rec.label === 'string' && typeof rec.prompt === 'string') {
        out.push({ label: rec.label, kind: 'follow_up', legacyPrompt: rec.prompt });
      }
    }
    return out;
  }
  return [];
}

function formatWebMessageContent(content: string, isUser: boolean): string {
  if (isUser || !/<(?:b|i|code|pre|a\s)/i.test(content)) return content;
  return content
    .replace(/<a\s+href="([^"]+)"[^>]*>([^<]+)<\/a>/gi, '$2 ($1)')
    .replace(/<\/?(?:b|i|code|pre)>/gi, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

interface AssistantMessageBubbleProps {
  message: AssistantMessage;
  channel: 'telegram' | 'web' | 'phone' | null;
  activePendingIds: Set<string>;
  sending: boolean;
  onReply: (message: AssistantMessage) => void;
  onSelectOption: (messageId: string, index: number, legacyPrompt?: string) => void;
}

export function AssistantMessageBubble({
  message: msg,
  channel,
  activePendingIds,
  sending,
  onReply,
  onSelectOption,
}: AssistantMessageBubbleProps) {
  const isUser = msg.role === 'user';
  const actionType =
    msg.action_taken && typeof msg.action_taken.type === 'string'
      ? msg.action_taken.type
      : null;
  const options = !isUser ? parseMessageOptions(msg.action_taken) : [];
  const approveIds = options
    .filter((o) => o.kind === 'approve_action' && o.actionId)
    .map((o) => o.actionId as string);
  const anyApproveStillPending =
    approveIds.length === 0 || approveIds.some((id) => activePendingIds.has(id));

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] rounded-xl border p-3.5 text-sm ${
          isUser ? 'border-accent/40 bg-accent/10 text-fg' : 'border-border bg-bg text-fg'
        }`}
      >
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-fg-muted">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 font-semibold text-fg">
              {isUser ? (
                msg.input_modality === 'voice' ? (
                  <>
                    <Mic className="h-3 w-3 text-accent" />
                    Isaac (Voz{msg.audio_duration_sec ? ` · ${msg.audio_duration_sec}s` : ''})
                  </>
                ) : msg.input_modality === 'command' ? (
                  <>
                    <Terminal className="h-3 w-3" />
                    Comando
                  </>
                ) : (
                  'Isaac'
                )
              ) : (
                <>
                  <Bot className="h-3 w-3 text-accent" />
                  Labs Brain
                </>
              )}
            </span>
            <span>{new Date(msg.created_at).toLocaleTimeString('es-ES')}</span>
            {!isUser && msg.voice_reply_sent && (
              <span className="inline-flex items-center gap-1 rounded bg-success/15 px-1.5 py-0.5 text-[10px] font-medium text-success">
                <Volume2 className="h-3 w-3" /> Audio enviado
              </span>
            )}
            {!isUser && !msg.voice_reply_sent && channel === 'telegram' && (
              <span className="inline-flex items-center gap-1 text-[10px] text-fg-muted">
                <VolumeX className="h-3 w-3" /> Texto
              </span>
            )}
            {!isUser && msg.llm_model && (
              <span className="font-mono text-[10px]">{msg.llm_model}</span>
            )}
            {!isUser && msg.latency_ms !== null && (
              <span className="font-mono text-[10px]">{(msg.latency_ms / 1000).toFixed(1)}s</span>
            )}
          </div>

          {!isUser && (
            <button
              type="button"
              disabled={sending}
              onClick={() => onReply(msg)}
              title="Responder sobre este mensaje concreto"
              className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] text-fg-muted transition hover:bg-surface-muted hover:text-fg disabled:opacity-50"
            >
              <Reply className="h-3 w-3" />
              Responder
            </button>
          )}
        </div>

        <div className="whitespace-pre-wrap leading-relaxed">
          {formatWebMessageContent(msg.content, isUser)}
        </div>

        {(actionType || options.length > 0) && (
          <div className="mt-2 space-y-2 rounded-lg border border-border/70 bg-surface px-2.5 py-1.5 font-mono text-[11px] text-fg-muted">
            {actionType === 'living_agent_tools' && Array.isArray(msg.action_taken?.tools) ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <span>Herramientas:</span>
                {(msg.action_taken.tools as Array<{ toolName?: string }>).map((t, idx) => (
                  <span
                    key={`${t.toolName ?? 'tool'}-${idx}`}
                    className="rounded bg-accent/15 px-1.5 py-0.5 text-[10px] text-accent"
                  >
                    {t.toolName}
                  </span>
                ))}
              </div>
            ) : actionType ? (
              <div>
                Acción: <span className="text-fg">{actionType}</span>
              </div>
            ) : null}

            {options.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1 font-sans">
                {options.map((opt, idx) => {
                  const isResolved =
                    (opt.kind === 'approve_action' &&
                      Boolean(opt.actionId) &&
                      !activePendingIds.has(opt.actionId as string)) ||
                    (opt.kind === 'reject_action' &&
                      ((Boolean(opt.actionId) &&
                        !activePendingIds.has(opt.actionId as string)) ||
                        (approveIds.length > 0 && !anyApproveStillPending)));
                  const styleClass = isResolved
                    ? 'border-border bg-surface text-fg-muted line-through opacity-50 cursor-not-allowed'
                    : opt.kind === 'approve_action'
                      ? 'border-success/50 bg-success/10 text-fg hover:bg-success hover:text-white'
                      : opt.kind === 'reject_action'
                        ? 'border-danger/40 bg-danger/10 text-danger hover:bg-danger hover:text-white'
                        : 'border-accent/40 bg-accent/10 text-fg hover:bg-accent hover:text-accent-fg';
                  return (
                    <button
                      key={`${msg.id}-opt-${idx}`}
                      type="button"
                      disabled={sending || isResolved}
                      title={isResolved ? 'Acción ya resuelta' : undefined}
                      onClick={() => onSelectOption(msg.id, idx, opt.legacyPrompt)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition disabled:opacity-50 ${styleClass}`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
