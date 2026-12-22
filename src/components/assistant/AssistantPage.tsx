/**
 * @file AssistantPage.tsx
 * @module assistant
 * @tags @tag:ui:panel @tag:flow:voice-assistant @tag:data:assistant_conversations
 * @summary Historial persistente de conversaciones de voz/Telegram y chat directo con Labs Brain.
 */
'use client';

import { MessageSquare, Mic, Plus, RefreshCw, Reply, Send, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
  assistantApi,
  type AssistantConversation,
  type AssistantMessage,
  type SpanishVoicePreset,
} from '@/lib/brain/assistant.client';
import { livingBrainApi } from '@/lib/brain/living-brain.client';
import { AssistantMessageBubble } from './AssistantMessageBubble';
import { LivingBrainPanel } from './LivingBrainPanel';
import { VoiceSettingsBar } from './VoiceSettingsBar';

const QUICK_PROMPTS = [
  '¿Cuánto llevamos gastado este mes en IA y qué modelos tenemos activos?',
  'Resume mis activos, backlog abierto y qué debería priorizar hoy.',
  '¿Qué reglas de negocio y preferencias tienes en tu memoria viva?',
  '/radar',
];

export function AssistantPage() {
  const [conversations, setConversations] = useState<AssistantConversation[]>([]);
  const [voices, setVoices] = useState<SpanishVoicePreset[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [activePendingIds, setActivePendingIds] = useState<Set<string>>(new Set());
  const [draft, setDraft] = useState('');
  const [replyTarget, setReplyTarget] = useState<AssistantMessage | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const loadConversations = useCallback(async (preferredId?: string) => {
    setLoading(true);
    setError(null);
    try {
      const [list, voiceCatalog, pendingList] = await Promise.all([
        assistantApi.listConversations(),
        assistantApi.listVoices(),
        livingBrainApi.listPendingActions('pending').catch(() => []),
      ]);
      setConversations(list);
      setVoices(voiceCatalog);
      setActivePendingIds(new Set(pendingList.map((p) => p.id)));
      const nextId =
        preferredId && list.some((c) => c.id === preferredId)
          ? preferredId
          : (list[0]?.id ?? null);
      setSelectedId(nextId);
      if (nextId) {
        const msgs = await assistantApi.listMessages(nextId);
        setMessages(msgs);
      } else {
        setMessages([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cargando conversaciones');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadConversations();
  }, [loadConversations]);

  async function handleSelectConversation(id: string) {
    setSelectedId(id);
    setReplyTarget(null);
    setError(null);
    try {
      const msgs = await assistantApi.listMessages(id);
      setMessages(msgs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cargando mensajes');
    }
  }

  function handleConversationUpdated(updated: AssistantConversation) {
    setConversations((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  }

  async function handleNewWebSession() {
    setError(null);
    setReplyTarget(null);
    try {
      const created = await assistantApi.resetWebConversation();
      await loadConversations(created.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear una sesión nueva');
    }
  }

  const selectedConv = conversations.find((c) => c.id === selectedId) ?? null;

  function resolveActiveTarget(): {
    channel: 'telegram' | 'web' | 'phone';
    externalChatId: string;
  } {
    if (selectedConv?.is_active) {
      return {
        channel: selectedConv.channel,
        externalChatId: selectedConv.external_chat_id,
      };
    }
    return { channel: 'web', externalChatId: 'owner-web' };
  }

  async function handleSend(textOverride?: string, explicitReplyId?: string) {
    const text = (textOverride ?? draft).trim();
    if (!text || sending) return;
    setSending(true);
    setError(null);
    try {
      const replyId = explicitReplyId ?? replyTarget?.id;
      const target = resolveActiveTarget();
      const res = await assistantApi.sendWebMessage(text, {
        ...target,
        replyToMessageId: replyId,
      });
      setDraft('');
      setReplyTarget(null);
      await loadConversations(res.conversation.id);
      setRefreshTick((n) => n + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error enviando mensaje a Labs Brain');
    } finally {
      setSending(false);
    }
  }

  async function handleSelectOption(messageId: string, index: number, legacyPrompt?: string) {
    if (sending) return;
    if (legacyPrompt) {
      await handleSend(legacyPrompt, messageId);
      return;
    }
    setSending(true);
    setError(null);
    try {
      const target = resolveActiveTarget();
      const res = await assistantApi.selectMessageOption(messageId, index, target);
      setReplyTarget(null);
      const convId =
        res.kind === 'follow_up_turn' ? res.turn.conversation.id : res.conversationId;
      await loadConversations(convId);
      setRefreshTick((n) => n + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo ejecutar la opción seleccionada');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Cerebro Vivo · Voz y Agente CTO</h1>
          <p className="mt-1 text-sm text-fg-muted">
            Agente multi-herramienta (Telegram + Web) con introspección real a 0 €, decisiones
            dinámicas y Working Memory auto-evolutiva. Usa <code>/pro</code> para activar modelos
            Pro en un turno concreto.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadConversations(selectedId ?? undefined)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium hover:bg-surface-muted"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refrescar
          </button>
          <button
            type="button"
            onClick={() => void handleNewWebSession()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-xs font-medium text-accent-fg hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" />
            Nueva sesión web
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      <LivingBrainPanel
        activeConversationId={selectedId}
        refreshSignal={refreshTick}
        onActionExecuted={() => void loadConversations(selectedId ?? undefined)}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <aside className="space-y-2 lg:col-span-4">
          <div className="rounded-xl border border-border bg-surface p-3">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                Sesiones ({conversations.length})
              </span>
              <StatusBadge tone="success">Groq Whisper + Edge TTS · 0 €</StatusBadge>
            </div>

            {loading ? (
              <p className="px-2 py-6 text-center text-xs text-fg-muted">Cargando historial…</p>
            ) : conversations.length === 0 ? (
              <p className="px-2 py-6 text-center text-xs text-fg-muted">
                Aún no hay conversaciones. Manda una nota de voz a tu bot de Telegram o escribe aquí
                abajo.
              </p>
            ) : (
              <div className="space-y-1.5">
                {conversations.map((conv) => {
                  const isSelected = conv.id === selectedId;
                  return (
                    <button
                      key={conv.id}
                      type="button"
                      onClick={() => void handleSelectConversation(conv.id)}
                      className={`w-full rounded-lg border p-3 text-left transition ${
                        isSelected
                          ? 'border-accent bg-accent/10'
                          : 'border-border/70 bg-bg hover:bg-surface-muted'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                          {conv.channel === 'telegram' ? (
                            <Mic className="h-3.5 w-3.5 text-accent" />
                          ) : (
                            <MessageSquare className="h-3.5 w-3.5 text-fg-muted" />
                          )}
                          <span className="uppercase">{conv.channel}</span>
                        </span>
                        <StatusBadge tone={conv.is_active ? 'success' : 'neutral'}>
                          {conv.is_active ? 'Activa' : 'Archivada'}
                        </StatusBadge>
                      </div>
                      <div className="mt-1 truncate text-sm font-medium">{conv.title}</div>
                      <div className="mt-1 flex items-center justify-between text-[11px] text-fg-muted">
                        <span>Voz: {conv.reply_voice_mode}</span>
                        <span>{new Date(conv.last_message_at).toLocaleString('es-ES')}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-border bg-surface p-4 text-xs text-fg-muted">
            <div className="mb-2 font-semibold text-fg">Comandos rápidos en Telegram</div>
            <ul className="space-y-1 font-mono text-[11px]">
              <li>/radar — Últimas señales relevantes</li>
              <li>/backlog — Tareas abiertas de decisión</li>
              <li>/leads — Solicitudes y clientes</li>
              <li>/briefing — Generar briefing diario ahora</li>
              <li>/voz auto | on | off — Respuesta en audio</li>
              <li>/voz ximena | alvaro | elvira — Cambiar voz</li>
              <li>/nuevo — Empezar hilo limpio</li>
            </ul>
          </div>
        </aside>

        <section className="flex flex-col rounded-xl border border-border bg-surface lg:col-span-8">
          {selectedConv && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
              <div>
                <div className="text-sm font-semibold">{selectedConv.title}</div>
                <div className="text-xs text-fg-muted">
                  Canal: {selectedConv.channel} · Chat ID: {selectedConv.external_chat_id}
                </div>
              </div>
              {voices.length > 0 && (
                <VoiceSettingsBar
                  conversation={selectedConv}
                  voices={voices}
                  onUpdated={handleConversationUpdated}
                  onError={setError}
                />
              )}
            </div>
          )}

          <div className="max-h-[520px] flex-1 space-y-3 overflow-y-auto p-4">
            {messages.length === 0 ? (
              <div className="py-12 text-center text-sm text-fg-muted">
                Envía un mensaje abajo o mándale una nota de voz a tu bot de Telegram para empezar.
              </div>
            ) : (
              messages.map((msg) => (
                <AssistantMessageBubble
                  key={msg.id}
                  message={msg}
                  channel={selectedConv?.channel ?? null}
                  activePendingIds={activePendingIds}
                  sending={sending}
                  onReply={setReplyTarget}
                  onSelectOption={(mId, idx, legacy) => void handleSelectOption(mId, idx, legacy)}
                />
              ))
            )}
          </div>

          <div className="border-t border-border p-4">
            {replyTarget && (
              <div className="mb-2.5 flex items-start justify-between gap-2 rounded-lg border border-accent/40 bg-accent/10 px-3 py-2 text-xs">
                <div className="min-w-0">
                  <div className="inline-flex items-center gap-1 font-semibold text-accent">
                    <Reply className="h-3 w-3" />
                    Respondiendo a Labs Brain:
                  </div>
                  <div className="truncate text-fg-muted">{replyTarget.content.slice(0, 140)}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setReplyTarget(null)}
                  className="rounded p-1 text-fg-muted hover:bg-surface hover:text-fg"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <div className="mb-2.5 flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={sending}
                  onClick={() => void handleSend(q)}
                  className="rounded-full border border-border bg-bg px-2.5 py-1 text-[11px] text-fg-muted transition hover:border-accent hover:text-fg disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleSend();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                disabled={sending}
                placeholder={
                  replyTarget
                    ? 'Pregunta una duda, pide un ajuste o confirma sobre ese mensaje...'
                    : 'Pregúntale a Labs Brain sobre tu Radar, Backlog, Leads o pide apuntar una tarea...'
                }
                className="flex-1 rounded-lg border border-border bg-bg px-3.5 py-2.5 text-sm outline-none focus:border-accent"
              />
              <button
                type="submit"
                disabled={sending || !draft.trim()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-fg hover:opacity-90 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {sending ? 'Pensando…' : 'Enviar'}
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
