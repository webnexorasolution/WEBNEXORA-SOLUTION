const memoryBuckets = new Map();

function checkMemoryRateLimit(key, maxRequests, windowSeconds) {
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const entry = memoryBuckets.get(key);

  if (!entry || entry.resetAt <= now) {
    memoryBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { limited: false, remaining: Math.max(0, maxRequests - 1), source: 'memory' };
  }

  if (entry.count >= maxRequests) {
    return { limited: true, remaining: 0, source: 'memory' };
  }

  entry.count += 1;
  return {
    limited: false,
    remaining: Math.max(0, maxRequests - entry.count),
    source: 'memory',
  };
}

export async function checkRateLimit(key, maxRequests, windowSeconds, env = {}) {
  const restUrl = env.UPSTASH_REDIS_REST_URL?.trim().replace(/\/+$/, '');
  const restToken = env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (!restUrl || !restToken) {
    return checkMemoryRateLimit(key, maxRequests, windowSeconds);
  }

  try {
    const response = await fetch(`${restUrl}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${restToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([
        ['INCR', key],
        ['EXPIRE', key, windowSeconds, 'NX'],
      ]),
    });

    if (!response.ok) {
      throw new Error(`Upstash HTTP ${response.status}`);
    }

    const results = await response.json();
    const count = Number(results?.[0]?.result ?? 1);
    if (!Number.isFinite(count)) {
      throw new Error('Unexpected Upstash response');
    }

    return {
      limited: count > maxRequests,
      remaining: Math.max(0, maxRequests - count),
      source: 'upstash',
    };
  } catch (err) {
    console.warn('[Webnexora RateLimit] Upstash unavailable, falling back to memory:', err);
    return checkMemoryRateLimit(key, maxRequests, windowSeconds);
  }
}
