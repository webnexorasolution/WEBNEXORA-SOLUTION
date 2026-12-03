import { getKnowledgeChunks, tokenize } from '../lib/rag/knowledgeBase.js';
import { retrieveRelevantChunks } from '../lib/rag/retriever.js';
import { getPgPool } from './db.js';

const globalRagState = globalThis;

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
`;

export async function ensureRagSchema(pool) {
  if (globalRagState.__webnexoraRagSchemaReady) return;
  await pool.query(SCHEMA_SQL);
  globalRagState.__webnexoraRagSchemaReady = true;
}

export async function syncKnowledgeToPostgres(databaseUrl, { pruneBuiltIn = false } = {}) {
  const pool = getPgPool(databaseUrl);
  if (!pool) return 0;

  await ensureRagSchema(pool);
  const chunks = getKnowledgeChunks();
  const ids = chunks.map((c) => c.id);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    if (pruneBuiltIn) {
      await client.query(
        "DELETE FROM public.rag_documents WHERE id NOT LIKE 'custom-%' AND NOT (id = ANY($1::text[]))",
        [ids]
      );
    }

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
    globalRagState.__webnexoraRagSeeded = true;
    return chunks.length;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function ensureSeededOnce(pool, databaseUrl) {
  if (globalRagState.__webnexoraRagSeeded) return;
  await ensureRagSchema(pool);

  const countRes = await pool.query(
    "SELECT COUNT(*)::text AS count FROM public.rag_documents WHERE id LIKE 'wn-%'"
  );
  const wnCount = Number(countRes.rows[0]?.count ?? '0');

  if (wnCount === 0) {
    await syncKnowledgeToPostgres(databaseUrl, { pruneBuiltIn: true });
  } else {
    globalRagState.__webnexoraRagSeeded = true;
  }
}

function makeSnippet(content, maxLength = 150) {
  const clean = String(content || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength - 1).trimEnd()}…`;
}

export async function retrieveHybridChunks(query, topK, databaseUrl) {
  const localChunks = retrieveRelevantChunks(query, topK);
  const pool = getPgPool(databaseUrl);
  if (!pool || !databaseUrl) {
    return { chunks: localChunks, source: 'bm25-memory' };
  }

  try {
    await ensureSeededOnce(pool, databaseUrl);

    const expandedTokens = Array.from(new Set(tokenize(query, true))).slice(0, 12);
    const tsQueryOr = expandedTokens.join(' | ');
    const likePattern = `%${String(query || '').trim().slice(0, 80)}%`;

    const pgResult = await pool.query(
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
    const merged = new Map();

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
          Math.min(
            0.99,
            Math.max(existing.score, existing.score * 0.65 + normalizedDbScore * 0.35)
          ).toFixed(2)
        );
      } else {
        merged.set(row.id, {
          id: row.id,
          docId: row.doc_id,
          title: row.title,
          category: row.category,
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

export async function logChatExchange({
  databaseUrl,
  sessionId,
  userMessage,
  assistantReply,
  mode,
  model,
  citations,
  retrievedCount,
  clientIp,
}) {
  const pool = getPgPool(databaseUrl);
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
        sessionId,
        userMessage,
        assistantReply,
        mode,
        model ?? null,
        JSON.stringify(citations),
        retrievedCount,
        clientIp,
      ]
    );
  } catch (err) {
    console.warn('[Webnexora DB] Failed to log chat exchange:', err);
  }
}
