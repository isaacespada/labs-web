/**
 * @file VoiceSettingsBar.tsx
 * @module assistant
 * @tags @tag:ui:controls @tag:flow:voice-assistant @tag:data:assistant_conversations
 * @summary Barra de configuración de voz neural (modo, voz española, velocidad y prueba en navegador).
 */
'use client';

import { Loader2, Volume2 } from 'lucide-react';
import { useRef, useState } from 'react';
import {
  assistantApi,
  type AssistantConversation,
  type AssistantVoiceMode,
  type AssistantVoiceRate,
  type SpanishVoicePreset,
} from '@/lib/brain/assistant.client';

const VOICE_MODE_LABELS: Record<AssistantVoiceMode, string> = {
  auto: 'Auto (audio si hablas por voz)',
  always: 'Siempre texto + audio',
  never: 'Solo texto',
};

const VOICE_RATES: readonly { value: AssistantVoiceRate; label: string }[] = [
  { value: '-10%', label: '0.9x Pausada' },
  { value: '+0%', label: '1.0x Normal' },
  { value: '+10%', label: '1.1x Ágil' },
  { value: '+20%', label: '1.2x Rápida' },
];

interface VoiceSettingsBarProps {
  conversation: AssistantConversation;
  voices: SpanishVoicePreset[];
  onUpdated: (updated: AssistantConversation) => void;
  onError: (message: string) => void;
}

export function VoiceSettingsBar({
  conversation,
  voices,
  onUpdated,
  onError,
}: VoiceSettingsBarProps) {
  const [previewing, setPreviewing] = useState(false);
  const [saving, setSaving] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  async function patchSettings(patch: {
    reply_voice_mode?: AssistantVoiceMode;
    voice_name?: string;
    voice_rate?: AssistantVoiceRate;
  }) {
    setSaving(true);
    try {
      const updated = await assistantApi.updateVoiceSettings(conversation.id, patch);
      onUpdated(updated);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'No se pudo guardar la configuración de voz');
    } finally {
      setSaving(false);
    }
  }

  async function handlePreview() {
    setPreviewing(true);
    try {
      const url = await assistantApi.fetchVoicePreviewBlobUrl(
        conversation.voice_name,
        conversation.voice_rate,
      );
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => URL.revokeObjectURL(url);
      await audio.play();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'No se pudo reproducir la muestra de voz');
    } finally {
      setPreviewing(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <select
        aria-label="Voz neural"
        disabled={saving}
        value={conversation.voice_name}
        onChange={(e) => void patchSettings({ voice_name: e.target.value })}
        className="rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs"
      >
        {voices.map((v) => (
          <option key={v.id} value={v.id}>
            {v.label}
          </option>
        ))}
      </select>

      <select
        aria-label="Velocidad de voz"
        disabled={saving}
        value={conversation.voice_rate}
        onChange={(e) => void patchSettings({ voice_rate: e.target.value as AssistantVoiceRate })}
        className="rounded-lg border border-border bg-bg px-2 py-1.5 text-xs"
      >
        {VOICE_RATES.map((r) => (
          <option key={r.value} value={r.value}>
            {r.label}
          </option>
        ))}
      </select>

      <select
        aria-label="Modo de respuesta de audio"
        disabled={saving}
        value={conversation.reply_voice_mode}
        onChange={(e) =>
          void patchSettings({ reply_voice_mode: e.target.value as AssistantVoiceMode })
        }
        className="rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs"
      >
        {(['auto', 'always', 'never'] as const).map((mode) => (
          <option key={mode} value={mode}>
            {VOICE_MODE_LABELS[mode]}
          </option>
        ))}
      </select>

      <button
        type="button"
        disabled={previewing}
        onClick={() => void handlePreview()}
        className="inline-flex items-center gap-1.5 rounded-lg border border-accent/50 bg-accent/10 px-2.5 py-1.5 text-xs font-medium text-fg transition hover:bg-accent/20 disabled:opacity-50"
      >
        {previewing ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Volume2 className="h-3.5 w-3.5 text-accent" />
        )}
        {previewing ? 'Generando…' : 'Probar voz'}
      </button>
    </div>
  );
}
