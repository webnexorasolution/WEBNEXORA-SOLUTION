import { z } from 'zod';
import {
  buildCitations,
  buildGroundedSystemPrompt,
  buildLocalRagResponse,
} from '../lib/rag/retriever.js';
import { logChatExchange, retrieveHybridChunks } from './ragDb.js';
import { checkRateLimit } from './rateLimit.js';

const chatRequestSchema = z.object({
  message: z.string().trim().min(1, 'Please enter a message.').max(1200, 'Message is too long.'),
  sessionId: z.string().trim().max(120).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().trim().min(1).max(2000),
      })
    )
    .max(10)
    .optional()
    .default([]),
});

async function callOpenRouter(apiKey, model, systemPrompt, history, userMessage, siteUrl) {
  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.slice(-6).map((m) => ({ role: m.role, content: m.content })),
    { role: 'user', content: userMessage },
  ];

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      'HTTP-Referer': siteUrl || 'https://webnexora.runs-on.dev',
      'X-Title': 'Webnexora Solution Assistant',
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.3,
      max_tokens: 1500,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`OpenRouter HTTP ${response.status}: ${errText.slice(0, 240)}`);
  }

  const json = await response.json();
  const reply = json.choices?.[0]?.message?.content?.trim();
  if (!reply) {
    throw new Error('OpenRouter returned an empty response.');
  }

  return { reply, model: json.model || model };
}

async function callGeminiDirect(apiKey, model, systemPrompt, history, userMessage) {
  const contents = [
    ...history.slice(-6).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    })),
    { role: 'user', parts: [{ text: userMessage }] },
  ];

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 1500,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Gemini HTTP ${response.status}: ${errText.slice(0, 240)}`);
  }

  const json = await response.json();
  const reply = json.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? '')
    .join('')
    .trim();

  if (!reply) {
    throw new Error('Gemini returned an empty response.');
  }

  return { reply, model };
}

export async function handleChatRequest(rawBody, clientIp, env = {}) {
  const rl = await checkRateLimit(`rl:chat:${clientIp}`, 20, 60, env);
  if (rl.limited) {
    return {
      status: 429,
      body: {
        ok: false,
        error: 'Too many requests. Please wait a moment before sending another message.',
      },
    };
  }

  const parsed = chatRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return {
      status: 400,
      body: {
        ok: false,
        error: parsed.error.issues[0]?.message || 'Invalid chat request.',
      },
    };
  }

  const { message, history, sessionId } = parsed.data;
  const resolvedSessionId = sessionId || `anon-${clientIp}`;

  const { chunks: retrieved } = await retrieveHybridChunks(message, 7, env.DATABASE_URL);
  const citations = buildCitations(retrieved);
  const suggestedServiceSlug = retrieved[0]?.serviceSlug;
  const systemPrompt = buildGroundedSystemPrompt(retrieved);

  const openRouterKey = env.OPENROUTER_API_KEY?.trim();
  const openRouterModel = env.OPENROUTER_MODEL?.trim() || 'google/gemini-3.8-flash';
  const geminiKey = env.GEMINI_API_KEY?.trim();
  const geminiModel = env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';

  if (openRouterKey) {
    const candidateModels = Array.from(
      new Set([openRouterModel, 'google/gemma-4-31b-it:free', 'openrouter/free'])
    );
    for (const candidate of candidateModels) {
      try {
        const result = await callOpenRouter(
          openRouterKey,
          candidate,
          systemPrompt,
          history,
          message,
          env.VITE_SITE_URL
        );

        await logChatExchange({
          databaseUrl: env.DATABASE_URL,
          sessionId: resolvedSessionId,
          userMessage: message,
          assistantReply: result.reply,
          mode: 'openrouter',
          model: result.model,
          citations,
          retrievedCount: retrieved.length,
          clientIp,
        });

        return {
          status: 200,
          body: {
            ok: true,
            reply: result.reply,
            citations,
            mode: 'openrouter',
            model: result.model,
            retrievedCount: retrieved.length,
            suggestedServiceSlug,
          },
        };
      } catch (err) {
        console.warn(`[Webnexora RAG] OpenRouter (${candidate}) failed:`, err);
      }
    }
  }

  if (geminiKey) {
    try {
      const result = await callGeminiDirect(
        geminiKey,
        geminiModel,
        systemPrompt,
        history,
        message
      );

      await logChatExchange({
        databaseUrl: env.DATABASE_URL,
        sessionId: resolvedSessionId,
        userMessage: message,
        assistantReply: result.reply,
        mode: 'gemini',
        model: result.model,
        citations,
        retrievedCount: retrieved.length,
        clientIp,
      });

      return {
        status: 200,
        body: {
          ok: true,
          reply: result.reply,
          citations,
          mode: 'gemini',
          model: result.model,
          retrievedCount: retrieved.length,
          suggestedServiceSlug,
        },
      };
    } catch (err) {
      console.warn('[Webnexora RAG] Gemini call failed, falling back to Local RAG:', err);
    }
  }

  const local = buildLocalRagResponse(message, retrieved);

  await logChatExchange({
    databaseUrl: env.DATABASE_URL,
    sessionId: resolvedSessionId,
    userMessage: message,
    assistantReply: local.reply,
    mode: 'local-rag',
    citations: local.citations,
    retrievedCount: retrieved.length,
    clientIp,
  });

  return {
    status: 200,
    body: {
      ok: true,
      reply: local.reply,
      citations: local.citations,
      mode: 'local-rag',
      retrievedCount: retrieved.length,
      suggestedServiceSlug: local.suggestedServiceSlug,
    },
  };
}
