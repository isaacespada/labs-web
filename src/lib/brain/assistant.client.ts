import { z } from 'zod';
import { createBrowserSupabaseClient } from '../supabase/client';
import { brainRequest, getBrainBaseUrl } from './brain.http';

export const spanishVoicePresetSchema = z.object({
  id: z.string(),
  alias: z.string(),
  label: z.string(),
  region: z.string(),
  gender: z.enum(['male', 'female']),
});

export const assistantConversationSchema = z.object({
  id: z.string().uuid(),
  channel: z.enum(['telegram', 'web', 'phone']),
  external_chat_id: z.string(),
  title: z.string(),
  reply_voice_mode: z.enum(['auto', 'always', 'never']),
  voice_name: z.string().default('es-ES-AlvaroNeural'),
  voice_rate: z.string().default('+0%'),
  is_active: z.boolean(),
  last_message_at: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const assistantMessageSchema = z.object({
  id: z.string().uuid(),
  conversation_id: z.string().uuid(),
  role: z.enum(['user', 'assistant']),
  input_modality: z.enum(['text', 'voice', 'command']),
  content: z.string(),
  transcript: z.string().nullable(),
  audio_duration_sec: z.number().nullable(),
  voice_reply_sent: z.boolean(),
  action_taken: z.record(z.unknown()).nullable(),
  llm_provider: z.string().nullable(),
  llm_model: z.string().nullable(),
  cost_usd: z.coerce.number(),
  latency_ms: z.number().nullable(),
  created_at: z.string(),
});

export const assistantTurnResponseSchema = z.object({
  conversation: assistantConversationSchema,
  userMessage: assistantMessageSchema,
  assistantMessage: assistantMessageSchema,
  replyMd: z.string(),
  spokenSummary: z.string(),
  shouldSendVoice: z.boolean(),
  actionTaken: z.record(z.unknown()).nullable(),
});

export const optionSelectionResponseSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('action_result'),
    optionLabel: z.string(),
    decision: z.enum(['approve', 'reject']),
    actionId: z.string().nullable(),
    conversationId: z.string().uuid(),
    summaryMd: z.string(),
    spokenSummary: z.string(),
  }),
  z.object({
    kind: z.literal('follow_up_turn'),
    optionLabel: z.string(),
    turn: assistantTurnResponseSchema,
  }),
]);

export type SpanishVoicePreset = z.infer<typeof spanishVoicePresetSchema>;
export type AssistantConversation = z.infer<typeof assistantConversationSchema>;
export type AssistantMessage = z.infer<typeof assistantMessageSchema>;
export type OptionSelectionResponse = z.infer<typeof optionSelectionResponseSchema>;
export type AssistantVoiceMode = AssistantConversation['reply_voice_mode'];
export type AssistantVoiceRate = '-10%' | '+0%' | '+10%' | '+20%';

export const assistantApi = {
  listVoices: () => brainRequest('/api/v1/assistant/voices', z.array(spanishVoicePresetSchema)),

  listConversations: () =>
    brainRequest('/api/v1/assistant/conversations', z.array(assistantConversationSchema)),

  listMessages: (conversationId: string) =>
    brainRequest(
      `/api/v1/assistant/conversations/${conversationId}/messages`,
      z.array(assistantMessageSchema),
    ),

  updateVoiceSettings: (
    conversationId: string,
    patch: {
      reply_voice_mode?: AssistantVoiceMode;
      voice_name?: string;
      voice_rate?: AssistantVoiceRate;
    },
  ) =>
    brainRequest(
      `/api/v1/assistant/conversations/${conversationId}/voice-mode`,
      assistantConversationSchema,
      {
        method: 'PATCH',
        body: JSON.stringify(patch),
      },
    ),

  fetchVoicePreviewBlobUrl: async (voiceName: string, voiceRate: string): Promise<string> => {
    const supabase = createBrowserSupabaseClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.access_token) {
      throw new Error('Sesión no autenticada');
    }

    const res = await fetch(`${getBrainBaseUrl()}/api/v1/assistant/voice-preview`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${session.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ voice_name: voiceName, voice_rate: voiceRate }),
    });
    if (!res.ok) {
      throw new Error(`Error generando muestra de voz (${res.status})`);
    }
    const blob = await res.blob();
    return URL.createObjectURL(blob);
  },

  resetWebConversation: () =>
    brainRequest('/api/v1/assistant/conversations/reset', assistantConversationSchema, {
      method: 'POST',
      body: JSON.stringify({ channel: 'web', external_chat_id: 'owner-web' }),
    }),

  sendWebMessage: (
    message: string,
    opts?: {
      channel?: 'telegram' | 'web' | 'phone';
      externalChatId?: string;
      replyToMessageId?: string;
    },
  ) =>
    brainRequest('/api/v1/assistant/messages', assistantTurnResponseSchema, {
      method: 'POST',
      body: JSON.stringify({
        message,
        channel: opts?.channel ?? 'web',
        external_chat_id: opts?.externalChatId ?? 'owner-web',
        ...(opts?.replyToMessageId ? { reply_to_message_id: opts.replyToMessageId } : {}),
      }),
    }),

  selectMessageOption: (
    messageId: string,
    index: number,
    opts?: { channel?: 'telegram' | 'web' | 'phone'; externalChatId?: string },
  ) =>
    brainRequest(
      `/api/v1/assistant/messages/${encodeURIComponent(messageId)}/options/${index}`,
      optionSelectionResponseSchema,
      {
        method: 'POST',
        body: JSON.stringify({
          channel: opts?.channel ?? 'web',
          external_chat_id: opts?.externalChatId ?? 'owner-web',
        }),
      },
    ),
};
