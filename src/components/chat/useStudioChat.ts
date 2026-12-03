import { useCallback, useEffect, useState } from 'react';
import { buildLocalRagResponse, retrieveRelevantChunks } from '@/lib/rag/retriever';
import type { ChatApiResponse, ChatMessage, ChatMode } from '@/lib/rag/types';

const STORAGE_KEY = 'webnexora_studio_chat_v1';
const SESSION_KEY = 'webnexora_studio_session_v1';

function getOrCreateSessionId(): string {
  if (typeof window === 'undefined') return 'ssr-session';
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const created = `wn-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    window.sessionStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return `wn-${Date.now().toString(36)}`;
  }
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Welcome to **Webnexora Solution**. I can answer questions about our web design, development, e-commerce, maintenance services, 5-step process, and sample work — grounded directly in our studio knowledge base.",
  createdAt: new Date().toISOString(),
};

function loadInitialMessages(): ChatMessage[] {
  if (typeof window === 'undefined') return [WELCOME_MESSAGE];
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [WELCOME_MESSAGE];
    const parsed = JSON.parse(raw) as ChatMessage[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [WELCOME_MESSAGE];
  } catch {
    return [WELCOME_MESSAGE];
  }
}

export function useStudioChat() {
  const [messages, setMessages] = useState<ChatMessage[]>(loadInitialMessages);
  const [isLoading, setIsLoading] = useState(false);
  const [activeMode, setActiveMode] = useState<ChatMode | null>(null);
  const [activeModel, setActiveModel] = useState<string | undefined>(undefined);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-24)));
    } catch {
      // Ignore storage quota errors
    }
  }, [messages]);

  const sendMessage = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || isLoading) return;

      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: trimmed,
        createdAt: new Date().toISOString(),
      };

      const historyPayload = messages
        .filter((m) => m.id !== 'welcome' && !m.isError)
        .slice(-8)
        .map((m) => ({ role: m.role, content: m.content }));

      setMessages((prev) => [...prev, userMsg]);
      setIsLoading(true);

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: trimmed,
            sessionId: getOrCreateSessionId(),
            history: historyPayload,
          }),
        });

        const contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.includes('application/json')) {
          const data = (await res.json()) as ChatApiResponse;
          if (data.ok && data.reply) {
            if (data.mode) setActiveMode(data.mode);
            if (data.model) setActiveModel(data.model);

            setMessages((prev) => [
              ...prev,
              {
                id: `assistant-${Date.now()}`,
                role: 'assistant',
                content: data.reply!,
                citations: data.citations,
                mode: data.mode,
                model: data.model,
                suggestedServiceSlug: data.suggestedServiceSlug,
                createdAt: new Date().toISOString(),
              },
            ]);
            setIsLoading(false);
            return;
          }
        }

        if (res.status === 429 || res.status === 400) {
          const errData = (await res.json().catch(() => ({}))) as ChatApiResponse;
          setMessages((prev) => [
            ...prev,
            {
              id: `err-${Date.now()}`,
              role: 'assistant',
              content:
                errData.error ||
                'Please check your message or wait a moment before trying again.',
              createdAt: new Date().toISOString(),
              isError: true,
            },
          ]);
          setIsLoading(false);
          return;
        }

        // Static-only host fallback (e.g. 404 /api/chat on static CDN)
        throw new Error(`API unavailable (${res.status})`);
      } catch {
        const chunks = retrieveRelevantChunks(trimmed, 5);
        const local = buildLocalRagResponse(trimmed, chunks);
        setActiveMode('local-rag');
        setActiveModel(undefined);

        setMessages((prev) => [
          ...prev,
          {
            id: `assistant-${Date.now()}`,
            role: 'assistant',
            content: local.reply,
            citations: local.citations,
            mode: 'local-rag',
            suggestedServiceSlug: local.suggestedServiceSlug,
            createdAt: new Date().toISOString(),
          },
        ]);
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, messages]
  );

  const clearChat = useCallback(() => {
    setMessages([{ ...WELCOME_MESSAGE, createdAt: new Date().toISOString() }]);
    setActiveMode(null);
    setActiveModel(undefined);
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  return {
    messages,
    isLoading,
    activeMode,
    activeModel,
    sendMessage,
    clearChat,
  };
}
