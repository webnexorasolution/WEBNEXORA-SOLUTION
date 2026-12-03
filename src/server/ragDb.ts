import type { Pool } from 'pg';
import { getKnowledgeChunks, tokenize } from '../lib/rag/knowledgeBase';
import { retrieveRelevantChunks } from '../lib/rag/retriever';
import type { ChatCitation, KnowledgeCategory, RetrievedChunk } from '../lib/rag/types';
import { getPgPool } from './db';

const globalRagState = globalThis as typeof globalThis & {
  __webnexoraSchemaReady?: boolean;
  __webnexoraSeeded?: boolean;
};

const SCHEMA_SQL = `
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS public.rag_documents (
  id TEXT PRIMARY KEY,
  doc_id TEXT NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  url TEXT NOT NULL,
  section_label TEXT NOT NULL,
  service_slug TEXT,
  content TEXT NOT NULL,
  keywords TEXT[] NOT NULL DEFAULT '{}',
  embedding vector(768),
  search_tsv tsvector GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(section_label, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(content, '')), 'C')
  ) STORED,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS rag_documents_tsv_idx
  ON public.rag_documents USING GIN (search_tsv);

CREATE INDEX IF NOT EXISTS rag_documents_category_idx
  ON public.rag_documents (category);

CREATE TABLE IF NOT EXISTS public.chat_messages (
  id BIGSERIAL PRIMARY KEY,
  session_id TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  mode TEXT,
  model TEXT,
  citations JSONB NOT NULL DEFAULT '[]'::jsonb,
  retrieved_count INT NOT NULL DEFAULT 0,
  client_ip TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS chat_messages_session_idx
  ON public.chat_messages (session_id, created_at);

CREATE TABLE IF NOT EXISTS public.contact_inquiries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  service TEXT,
  budget TEXT,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
`;

export async function ensureRagSchema(pool: Pool): Promise<void> {
  if (globalRagState.__webnexoraSchemaReady) return;
  await pool.query(SCHEMA_SQL);
  globalRagState.__webnexoraSchemaReady = true;
}

export async function syncKnowledgeToPostgres(databaseUrl?: string): Promise<number> {
  const pool = getPgPool(databaseUrl);
  if (!pool) return 0;

  await ensureRagSchema(pool);
  const chunks = getKnowledgeChunks();

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const chunk of chunks) {
      await client.query(
        `
        INSERT INTO public.rag_documents (
          id, doc_id, title, category, url, section_label, service_slug, content, keywords, updated_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, now())
        ON CONFLICT (id) DO UPDATE SET
          doc_id = EXCLUDED.doc_id,
          title = EXCLUDED.title,
          category = EXCLUDED.category,
          url = EXCLUDED.url,
          section_label = EXCLUDED.section_label,
          service_slug = EXCLUDED.service_slug,
          content = EXCLUDED.content,
          keywords = EXCLUDED.keywords,
          updated_at = now()
        `,
        [
          chunk.id,
          chunk.docId,
          chunk.title,
          chunk.category,
          chunk.url,
          chunk.sectionLabel,
          chunk.serviceSlug ?? null,
          chunk.content,
          chunk.keywords,
        ]
      );
    }
    await client.query('COMMIT');
    globalRagState.__webnexoraSeeded = true;
    return chunks.length;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function ensureSeededOnce(pool: Pool, databaseUrl: string): Promise<void> {
  if (globalRagState.__webnexoraSeeded) return;
  await ensureRagSchema(pool);

  const countRes = await pool.query<{ count: string }>(
    'SELECT COUNT(*)::text AS count FROM public.rag_documents'
  );
  const rowCount = Number(countRes.rows[0]?.count ?? '0');

  if (rowCount === 0) {
    await syncKnowledgeToPostgres(databaseUrl);
  } else {
    globalRagState.__webnexoraSeeded = true;
  }
}

function makeSnippet(content: string, maxLength = 150): string {
  const clean = content.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength - 1).trimEnd()}…`;
}

/**
 * Hybrid retrieval: combines Supabase PostgreSQL Full-Text Search (including any custom rows
 * inserted into `rag_documents`) with our in-memory BM25 + synonym-expanded retriever.
 */
export async function retrieveHybridChunks(
  query: string,
  topK: number,
  databaseUrl?: string
): Promise<{ chunks: RetrievedChunk[]; source: 'supabase+bm25' | 'bm25-memory' }> {
  const localChunks = retrieveRelevantChunks(query, topK);
  const pool = getPgPool(databaseUrl);
  if (!pool || !databaseUrl) {
    return { chunks: localChunks, source: 'bm25-memory' };
  }

  try {
    await ensureSeededOnce(pool, databaseUrl);

    const expandedTokens = Array.from(new Set(tokenize(query, true))).slice(0, 12);
    const tsQueryOr = expandedTokens.join(' | ');
    const likePattern = `%${query.trim().slice(0, 80)}%`;

    const pgResult = await pool.query<{
      id: string;
      doc_id: string;
      title: string;
      category: string;
      url: string;
      section_label: string;
      service_slug: string | null;
      content: string;
      fts_rank: number;
    }>(
      `
      SELECT
        id,
        doc_id,
        title,
        category,
        url,
        section_label,
        service_slug,
        content,
        GREATEST(
          ts_rank_cd(search_tsv, websearch_to_tsquery('english', $1)),
          CASE WHEN $2 <> '' THEN ts_rank_cd(search_tsv, to_tsquery('english', $2)) * 0.7 ELSE 0 END,
          CASE WHEN title ILIKE $3 OR content ILIKE $3 THEN 0.35 ELSE 0 END
        )::float8 AS fts_rank
      FROM public.rag_documents
      WHERE
        search_tsv @@ websearch_to_tsquery('english', $1)
        OR ($2 <> '' AND search_tsv @@ to_tsquery('english', $2))
        OR title ILIKE $3
        OR content ILIKE $3
      ORDER BY fts_rank DESC
      LIMIT $4
      `,
      [query, tsQueryOr, likePattern, topK + 3]
    );

    if (pgResult.rows.length === 0) {
      return { chunks: localChunks, source: 'supabase+bm25' };
    }

    const maxRank = Math.max(...pgResult.rows.map((r) => r.fts_rank), 0.1);
    const merged = new Map<string, RetrievedChunk>();

    for (const chunk of localChunks) {
      merged.set(chunk.id, chunk);
    }

    for (const row of pgResult.rows) {
      const normalizedDbScore = Number(
        Math.min(0.99, Math.max(0.25, row.fts_rank / maxRank)).toFixed(2)
      );
      const existing = merged.get(row.id);
      if (existing) {
        existing.score = Number(
          Math.min(0.99, Math.max(existing.score, existing.score * 0.65 + normalizedDbScore * 0.35)).toFixed(2)
        );
      } else {
        merged.set(row.id, {
          id: row.id,
          docId: row.doc_id,
          title: row.title,
          category: row.category as KnowledgeCategory,
          url: row.url,
          sectionLabel: row.section_label,
          content: row.content,
          score: normalizedDbScore,
          snippet: makeSnippet(row.content),
          serviceSlug: row.service_slug ?? undefined,
        });
      }
    }

    const combined = Array.from(merged.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);

    return { chunks: combined, source: 'supabase+bm25' };
  } catch (err) {
    console.warn('[Webnexora DB] Postgres retrieval fallback to memory:', err);
    return { chunks: localChunks, source: 'bm25-memory' };
  }
}

export async function logChatExchange(params: {
  databaseUrl?: string;
  sessionId: string;
  userMessage: string;
  assistantReply: string;
  mode: string;
  model?: string;
  citations: ChatCitation[];
  retrievedCount: number;
  clientIp: string;
}): Promise<void> {
  const pool = getPgPool(params.databaseUrl);
  if (!pool) return;

  try {
    await ensureRagSchema(pool);
    await pool.query(
      `
      INSERT INTO public.chat_messages (
        session_id, role, content, mode, model, citations, retrieved_count, client_ip
      )
      VALUES
        ($1, 'user', $2, NULL, NULL, '[]'::jsonb, 0, $8),
        ($1, 'assistant', $3, $4, $5, $6::jsonb, $7, $8)
      `,
      [
        params.sessionId,
        params.userMessage,
        params.assistantReply,
        params.mode,
        params.model ?? null,
        JSON.stringify(params.citations),
        params.retrievedCount,
        params.clientIp,
      ]
    );
  } catch (err) {
    console.warn('[Webnexora DB] Failed to log chat exchange:', err);
  }
}
