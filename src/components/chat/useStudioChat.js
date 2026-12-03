import { useCallback, useEffect, useState } from 'react';
import { buildLocalRagResponse, retrieveRelevantChunks } from '../../lib/rag/retriever.js';

const STORAGE_KEY = 'webnexora_rag_chat_v1';
const SESSION_KEY = 'webnexora_rag_session_v1';

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Hi! I am the **Webnexora AI Assistant**. Ask me about our custom websites, e-commerce storefronts, Capacitor mobile apps, SEO, 6-step process, timelines, or portfolio — grounded in our agency knowledge base.',
  createdAt: new Date().toISOString(),
};

function getOrCreateSessionId() {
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

function loadInitialMessages() {
  if (typeof window === 'undefined') return [WELCOME_MESSAGE];
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [WELCOME_MESSAGE];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [WELCOME_MESSAGE];
  } catch {
    return [WELCOME_MESSAGE];
  }
}

export function useStudioChat() {
  const [messages, setMessages] = useState(loadInitialMessages);
  const [isLoading, setIsLoading] = useState(false);
  const [activeMode, setActiveMode] = useState(null);
  const [activeModel, setActiveModel] = useState(undefined);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-24)));
    } catch {
      // Ignore storage errors
    }
  }, [messages]);

  const sendMessage = useCallback(
    async (rawText) => {
      const trimmed = String(rawText || '').trim();
      if (!trimmed || isLoading) return;

      const userMsg = {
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
          const data = await res.json();
          if (data.ok && data.reply) {
            if (data.mode) setActiveMode(data.mode);
            if (data.model) setActiveModel(data.model);

            setMessages((prev) => [
              ...prev,
              {
                id: `assistant-${Date.now()}`,
                role: 'assistant',
                content: data.reply,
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
          const errData = await res.json().catch(() => ({}));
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
