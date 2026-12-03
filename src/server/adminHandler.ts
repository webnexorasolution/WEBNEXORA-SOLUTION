import crypto from 'crypto';
import type { Pool } from 'pg';
import { z } from 'zod';
import { getKnowledgeChunks } from '../lib/rag/knowledgeBase';
import type { KnowledgeCategory } from '../lib/rag/types';
import { getPgPool } from './db';
import { ensureRagSchema, syncKnowledgeToPostgres } from './ragDb';

export interface AdminServerEnv {
  ADMIN_EMAIL?: string;
  ADMIN_PASSWORD?: string;
  ADMIN_SESSION_SECRET?: string;
  DATABASE_URL?: string;
  NODE_ENV?: string;
}

export interface AdminHandlerResult {
  status: number;
  body: Record<string, unknown>;
  setCookie?: string;
}

const COOKIE_NAME = 'webnexora_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

// Rate limit login attempts: 10 attempts per 10 minutes per IP
const LOGIN_WINDOW_MS = 10 * 60_000;
const LOGIN_MAX_ATTEMPTS = 10;
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function isLoginRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
    return false;
  }
  if (entry.count >= LOGIN_MAX_ATTEMPTS) return true;
  entry.count += 1;
  return false;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getSigningSecret(env: AdminServerEnv): string {
  const explicit = env.ADMIN_SESSION_SECRET?.trim();
  if (explicit) return explicit;
  // Deterministic fallback derived from configured credentials so stateless functions share a key
  const seed = `${env.ADMIN_EMAIL || ''}:${env.ADMIN_PASSWORD || ''}:webnexora-admin`;
  return crypto.createHash('sha256').update(seed).digest('hex');
}

function signSessionToken(email: string, secret: string): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = Buffer.from(JSON.stringify({ email, exp })).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(
  token: string | undefined,
  secret: string,
  expectedEmail: string
): { valid: boolean; email?: string } {
  if (!token || !expectedEmail) return { valid: false };
  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false };
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  if (!safeEqual(sig, expectedSig)) return { valid: false };

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      email?: string;
      exp?: number;
    };
    if (!decoded.email || !decoded.exp) return { valid: false };
    if (decoded.exp < Math.floor(Date.now() / 1000)) return { valid: false };
    if (!safeEqual(decoded.email.toLowerCase(), expectedEmail.toLowerCase())) {
      return { valid: false };
    }
    return { valid: true, email: decoded.email };
  } catch {
    return { valid: false };
  }
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        out[key] = val;
      }
    }
  }
  return out;
}

function buildCookieHeader(value: string, maxAgeSeconds: number, isSecure: boolean): string {
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (isSecure) parts.push('Secure');
  return parts.join('; ');
}

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Please enter your password.'),
});

const addDocSchema = z.object({
  id: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, 'ID may only contain lowercase letters, numbers, and hyphens.')
    .optional(),
  title: z.string().trim().min(2, 'Title is required.').max(140),
  category: z.enum([
    'studio',
    'service',
    'process',
    'project',
    'pricing',
    'maintenance',
    'faq',
    'contact',
  ] satisfies [KnowledgeCategory, ...KnowledgeCategory[]]),
  url: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .refine((val) => val.startsWith('/'), 'URL must be an internal route starting with /'),
  sectionLabel: z.string().trim().min(2).max(60),
  content: z.string().trim().min(10, 'Content must be at least 10 characters.').max(4000),
  keywords: z.array(z.string().trim().min(1).max(40)).max(20).optional().default([]),
});

async function getOverviewData(pool: Pool | null, databaseUrl?: string) {
  if (!pool || !databaseUrl) {
    const memoryChunks = getKnowledgeChunks();
    return {
      dbConnected: false,
      stats: {
        ragDocumentsCount: memoryChunks.length,
        customDocsCount: 0,
        chatMessagesCount: 0,
        uniqueSessionsCount: 0,
      },
      ragDocuments: memoryChunks.map((c) => ({
        id: c.id,
        docId: c.docId,
        title: c.title,
        category: c.category,
        url: c.url,
        sectionLabel: c.sectionLabel,
        content: c.content,
        keywords: c.keywords,
        isCustom: false,
        updatedAt: null,
      })),
      chatMessages: [],
    };
  }

  await ensureRagSchema(pool);

  const existingCount = await pool.query<{ count: string }>(
    'SELECT COUNT(*)::text AS count FROM public.rag_documents'
  );
  if (Number(existingCount.rows[0]?.count ?? '0') === 0) {
    await syncKnowledgeToPostgres(databaseUrl);
  }

  const docsRes = await pool.query<{
    id: string;
    doc_id: string;
    title: string;
    category: string;
    url: string;
    section_label: string;
    content: string;
    keywords: string[];
    updated_at: string;
  }>(
    `
    SELECT id, doc_id, title, category, url, section_label, content, keywords, updated_at
    FROM public.rag_documents
    ORDER BY (id LIKE 'custom-%') DESC, updated_at DESC, title ASC
    `
  );

  const msgsRes = await pool.query<{
    id: string;
    session_id: string;
    role: string;
    content: string;
    mode: string | null;
    model: string | null;
    citations: unknown;
    retrieved_count: number;
    created_at: string;
  }>(
    `
    SELECT id::text, session_id, role, content, mode, model, citations, retrieved_count, created_at
    FROM public.chat_messages
    ORDER BY id DESC
    LIMIT 120
    `
  );

  const countsRes = await pool.query<{ total_msgs: string; unique_sessions: string }>(
    `
    SELECT
      COUNT(*)::text AS total_msgs,
      COUNT(DISTINCT session_id)::text AS unique_sessions
    FROM public.chat_messages
    `
  );

  const customDocsCount = docsRes.rows.filter((r) => r.id.startsWith('custom-')).length;

  return {
    dbConnected: true,
    stats: {
      ragDocumentsCount: docsRes.rows.length,
      customDocsCount,
      chatMessagesCount: Number(countsRes.rows[0]?.total_msgs ?? '0'),
      uniqueSessionsCount: Number(countsRes.rows[0]?.unique_sessions ?? '0'),
    },
    ragDocuments: docsRes.rows.map((r) => ({
      id: r.id,
      docId: r.doc_id,
      title: r.title,
      category: r.category,
      url: r.url,
      sectionLabel: r.section_label,
      content: r.content,
      keywords: r.keywords || [],
      isCustom: r.id.startsWith('custom-'),
      updatedAt: r.updated_at,
    })),
    chatMessages: msgsRes.rows.map((m) => ({
      id: m.id,
      sessionId: m.session_id,
      role: m.role,
      content: m.content,
      mode: m.mode,
      model: m.model,
      citations: Array.isArray(m.citations) ? m.citations : [],
      retrievedCount: m.retrieved_count,
      createdAt: m.created_at,
    })),
  };
}

export async function handleAdminRequest(params: {
  method: string;
  action: string;
  docIdParam?: string;
  body?: unknown;
  cookieHeader?: string;
  clientIp: string;
  isHttps: boolean;
  env: AdminServerEnv;
}): Promise<AdminHandlerResult> {
  const { method, action, docIdParam, body, cookieHeader, clientIp, isHttps, env } = params;

  const adminEmail = env.ADMIN_EMAIL?.trim() || '';
  const adminPassword = env.ADMIN_PASSWORD?.trim() || '';
  const isConfigured = Boolean(adminEmail && adminPassword);
  const signingSecret = getSigningSecret(env);

  const cookies = parseCookies(cookieHeader);
  const session = isConfigured
    ? verifySessionToken(cookies[COOKIE_NAME], signingSecret, adminEmail)
    : { valid: false };

  if (method === 'GET' && action === 'session') {
    return {
      status: 200,
      body: {
        ok: true,
        configured: isConfigured,
        authenticated: session.valid,
        email: session.valid ? session.email : undefined,
      },
    };
  }

  if (method === 'POST' && action === 'logout') {
    return {
      status: 200,
      body: { ok: true },
      setCookie: buildCookieHeader('', 0, isHttps),
    };
  }

  if (method === 'POST' && action === 'login') {
    if (!isConfigured) {
      return {
        status: 503,
        body: {
          ok: false,
          code: 'NOT_CONFIGURED',
          error:
            'Admin login is not configured yet. Set ADMIN_EMAIL and ADMIN_PASSWORD in server environment variables.',
        },
      };
    }

    if (isLoginRateLimited(clientIp)) {
      return {
        status: 429,
        body: {
          ok: false,
          error: 'Too many login attempts. Please wait 10 minutes before trying again.',
        },
      };
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return {
        status: 400,
        body: {
          ok: false,
          error: parsed.error.issues[0]?.message || 'Invalid credentials format.',
        },
      };
    }

    const emailMatch = safeEqual(parsed.data.email.toLowerCase(), adminEmail.toLowerCase());
    const passwordMatch = safeEqual(parsed.data.password, adminPassword);

    if (!emailMatch || !passwordMatch) {
      return {
        status: 401,
        body: { ok: false, error: 'Invalid admin email or password.' },
      };
    }

    const token = signSessionToken(adminEmail, signingSecret);
    return {
      status: 200,
      body: { ok: true, email: adminEmail },
      setCookie: buildCookieHeader(token, SESSION_TTL_SECONDS, isHttps),
    };
  }

  // All remaining routes require a valid authenticated admin session
  if (!session.valid) {
    return {
      status: 401,
      body: { ok: false, error: 'Authentication required.' },
    };
  }

  const pool = getPgPool(env.DATABASE_URL);

  if (method === 'GET' && action === 'overview') {
    try {
      const data = await getOverviewData(pool, env.DATABASE_URL);
      return { status: 200, body: { ok: true, ...data } };
    } catch (err) {
      return {
        status: 500,
        body: {
          ok: false,
          error: err instanceof Error ? err.message : 'Failed to load database overview.',
        },
      };
    }
  }

  if (method === 'POST' && action === 'sync-docs') {
    if (!pool || !env.DATABASE_URL) {
      return {
        status: 503,
        body: { ok: false, error: 'DATABASE_URL is not configured.' },
      };
    }
    try {
      const syncedCount = await syncKnowledgeToPostgres(env.DATABASE_URL);
      return { status: 200, body: { ok: true, syncedCount } };
    } catch (err) {
      return {
        status: 500,
        body: {
          ok: false,
          error: err instanceof Error ? err.message : 'Failed to sync built-in documents.',
        },
      };
    }
  }

  if (method === 'POST' && action === 'add-doc') {
    if (!pool || !env.DATABASE_URL) {
      return {
        status: 503,
        body: { ok: false, error: 'DATABASE_URL is not configured.' },
      };
    }
    const parsed = addDocSchema.safeParse(body);
    if (!parsed.success) {
      return {
        status: 400,
        body: {
          ok: false,
          error: parsed.error.issues[0]?.message || 'Invalid knowledge document.',
        },
      };
    }

    const { title, category, url, sectionLabel, content, keywords } = parsed.data;
    const slug =
      parsed.data.id ||
      `custom-${title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 40)}-${Date.now().toString(36)}`;

    try {
      await ensureRagSchema(pool);
      await pool.query(
        `
        INSERT INTO public.rag_documents (
          id, doc_id, title, category, url, section_label, service_slug, content, keywords, updated_at
        )
        VALUES ($1, $1, $2, $3, $4, $5, NULL, $6, $7, now())
        ON CONFLICT (id) DO UPDATE SET
          title = EXCLUDED.title,
          category = EXCLUDED.category,
          url = EXCLUDED.url,
          section_label = EXCLUDED.section_label,
          content = EXCLUDED.content,
          keywords = EXCLUDED.keywords,
          updated_at = now()
        `,
        [slug, title, category, url, sectionLabel.toUpperCase(), content, keywords]
      );
      return { status: 200, body: { ok: true, id: slug } };
    } catch (err) {
      return {
        status: 500,
        body: {
          ok: false,
          error: err instanceof Error ? err.message : 'Failed to save knowledge document.',
        },
      };
    }
  }

  if (method === 'DELETE' && action === 'delete-doc') {
    if (!pool || !env.DATABASE_URL) {
      return {
        status: 503,
        body: { ok: false, error: 'DATABASE_URL is not configured.' },
      };
    }
    if (!docIdParam) {
      return { status: 400, body: { ok: false, error: 'Missing document id.' } };
    }
    try {
      await ensureRagSchema(pool);
      await pool.query('DELETE FROM public.rag_documents WHERE id = $1', [docIdParam]);
      return { status: 200, body: { ok: true, deletedId: docIdParam } };
    } catch (err) {
      return {
        status: 500,
        body: {
          ok: false,
          error: err instanceof Error ? err.message : 'Failed to delete document.',
        },
      };
    }
  }

  return {
    status: 400,
    body: { ok: false, error: 'Unsupported admin action.' },
  };
}
