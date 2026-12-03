import { Pool } from 'pg';

const globalForPg = globalThis;

function buildPoolConfig(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  const match = trimmed.match(
    /^(postgres(?:ql)?):\/\/([^:]+):(.+)@([^@/]+):(\d+)\/([^?]+)(?:\?(.*))?$/
  );

  if (match) {
    const [, , rawUser, rawPass, host, portStr, database] = match;
    let password = rawPass;
    if (password.startsWith('[') && password.endsWith(']')) {
      password = password.slice(1, -1);
    }
    try {
      password = decodeURIComponent(password);
    } catch {
      // Keep raw password if percent-decoding fails
    }

    return {
      host,
      port: Number(portStr) || 5432,
      user: decodeURIComponent(rawUser),
      password,
      database,
      ssl:
        host.includes('localhost') || host === '127.0.0.1'
          ? false
          : { rejectUnauthorized: false },
      max: 5,
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: 8_000,
    };
  }

  return {
    connectionString: trimmed,
    ssl:
      trimmed.includes('localhost') || trimmed.includes('127.0.0.1')
        ? false
        : { rejectUnauthorized: false },
    max: 5,
    idleTimeoutMillis: 20_000,
    connectionTimeoutMillis: 8_000,
  };
}

export function getPgPool(databaseUrl) {
  const url = databaseUrl?.trim();
  if (!url) return null;

  if (globalForPg.__webnexoraPgPool && globalForPg.__webnexoraPgUrl === url) {
    return globalForPg.__webnexoraPgPool;
  }

  const pool = new Pool(buildPoolConfig(url));
  pool.on('error', (err) => {
    console.warn('[Webnexora DB] Idle pool client error:', err.message);
  });

  globalForPg.__webnexoraPgPool = pool;
  globalForPg.__webnexoraPgUrl = url;
  return pool;
}
