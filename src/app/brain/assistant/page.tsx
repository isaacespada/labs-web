/**
 * @file page.tsx
 * @module assistant
 * @tags @tag:route:brain-assistant @tag:flow:voice-assistant
 * @summary Ruta privada /brain/assistant para historial de Telegram Voz y chat directo con Brain.
 */
import { AssistantPage } from '@/components/assistant/AssistantPage';

export default function BrainAssistantRoute() {
  return <AssistantPage />;
}
