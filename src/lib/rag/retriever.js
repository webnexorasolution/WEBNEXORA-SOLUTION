import { getKnowledgeChunks, tokenize } from './knowledgeBase.js';

function computeIdf(chunks) {
  const docFreq = {};
  const totalDocs = chunks.length || 1;

  for (const chunk of chunks) {
    const uniqueTokens = new Set(chunk.tokens);
    for (const token of uniqueTokens) {
      docFreq[token] = (docFreq[token] || 0) + 1;
    }
  }

  const idf = {};
  for (const [token, df] of Object.entries(docFreq)) {
    idf[token] = Math.log(1 + (totalDocs - df + 0.5) / (df + 0.5));
  }
  return idf;
}

function makeSnippet(content, maxLength = 150) {
  const clean = String(content || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength - 1).trimEnd()}…`;
}

export function retrieveRelevantChunks(query, topK = 5, chunks = getKnowledgeChunks()) {
  const trimmed = String(query || '').trim();
  if (!trimmed || chunks.length === 0) return [];

  const exactQueryTokens = tokenize(trimmed, false);
  const expandedQueryTokens = tokenize(trimmed, true);
  const queryTokenSet = new Set(expandedQueryTokens);
  if (queryTokenSet.size === 0) return [];

  const idf = computeIdf(chunks);
  const avgDocLen =
    chunks.reduce((sum, c) => sum + c.tokens.length, 0) / Math.max(chunks.length, 1);

  const k1 = 1.5;
  const b = 0.75;

  const queryBigrams = [];
  for (let i = 0; i < exactQueryTokens.length - 1; i++) {
    queryBigrams.push(`${exactQueryTokens[i]} ${exactQueryTokens[i + 1]}`);
  }

  const scored = [];

  for (const chunk of chunks) {
    let bm25 = 0;
    const docLen = Math.max(chunk.tokens.length, 1);

    for (const qToken of queryTokenSet) {
      const tf = chunk.termFreq[qToken] || 0;
      if (tf === 0) continue;

      const tokenIdf = idf[qToken] ?? 0.5;
      const numerator = tf * (k1 + 1);
      const denominator = tf + k1 * (1 - b + b * (docLen / avgDocLen));
      const exactWeight = exactQueryTokens.includes(qToken) ? 1.0 : 0.55;
      bm25 += tokenIdf * (numerator / denominator) * exactWeight;
    }

    if (bm25 <= 0) continue;

    let titleMatches = 0;
    const titleSet = new Set(chunk.titleTokens);
    for (const qToken of exactQueryTokens) {
      if (titleSet.has(qToken)) titleMatches++;
    }
    const titleBoost = titleMatches * 0.85;

    const normalizedContent = chunk.tokens.join(' ');
    let bigramBonus = 0;
    for (const bg of queryBigrams) {
      if (normalizedContent.includes(bg)) bigramBonus += 0.9;
    }

    const isQuestion = /\?|^(how|what|can|do|does|will|is|where|which|who)\b/i.test(trimmed);
    const faqBoost = isQuestion && chunk.category === 'faq' ? 0.45 : 0;

    const rawScore = bm25 + titleBoost + bigramBonus + faqBoost;

    scored.push({
      id: chunk.id,
      docId: chunk.docId,
      title: chunk.title,
      category: chunk.category,
      url: chunk.url,
      sectionLabel: chunk.sectionLabel,
      content: chunk.content,
      score: rawScore,
      snippet: makeSnippet(chunk.content),
      serviceSlug: chunk.serviceSlug,
    });
  }

  scored.sort((a, bScore) => bScore.score - a.score);

  const top = scored.slice(0, topK);
  const maxScore = top[0]?.score ?? 1;

  return top
    .map((item) => ({
      ...item,
      score: Number(Math.min(0.99, Math.max(0.15, item.score / Math.max(maxScore, 1))).toFixed(2)),
    }))
    .filter((item, idx) => idx === 0 || item.score >= 0.28);
}

export function buildCitations(chunks) {
  const seen = new Set();
  const citations = [];

  for (const chunk of chunks) {
    const key = `${chunk.url}::${chunk.title}`;
    if (seen.has(key)) continue;
    seen.add(key);
    citations.push({
      id: chunk.id,
      title: chunk.title,
      url: chunk.url,
      category: chunk.category,
      sectionLabel: chunk.sectionLabel,
      snippet: chunk.snippet,
      score: chunk.score,
    });
    if (citations.length >= 4) break;
  }
  return citations;
}

export function buildGroundedSystemPrompt(chunks) {
  const contextBlock =
    chunks.length > 0
      ? chunks
          .map(
            (chunk, index) =>
              `[Source ${index + 1}: ${chunk.title} | Route: ${chunk.url} | Section: ${chunk.sectionLabel}]\n${chunk.content}`
          )
          .join('\n\n')
      : 'No matching studio knowledge documents were retrieved for this query.';

  return [
    'You are the official Assistant for Webnexora Solution, a web development, e-commerce, mobile app (Capacitor), UI/UX, and SEO agency.',
    'STRICT GROUNDING RULES:',
    '1. Answer ONLY using the verified Webnexora Solution context provided below. Do NOT invent prices, timelines, or guarantees that are not in the context.',
    '2. Keep responses concise, crisp, and structured (short paragraphs or bullet points).',
    '3. If the context does not cover a question, politely state that and direct the user to [Contact](/contact) for a free 20-minute consultation.',
    '4. For internal page links, you may format them as [Page Name](/route). Do not use horizontal rules (---).',
    '',
    'RETRIEVED WEBNEXORA CONTEXT:',
    contextBlock,
  ].join('\n');
}

export function buildLocalRagResponse(query, chunks) {
  if (!chunks || chunks.length === 0) {
    return {
      reply:
        "I couldn't find an exact match for that in Webnexora Solution's knowledge base. We build custom websites, e-commerce storefronts, Capacitor mobile apps, UI/UX design systems, and SEO platforms.\n\nVisit our [Contact](/contact) page to schedule a free 20-minute consultation.",
      citations: [
        {
          id: 'fallback-contact',
          title: 'Contact Webnexora Solution',
          url: '/contact',
          category: 'contact',
          sectionLabel: 'CONTACT',
          snippet: 'Schedule a free 20-minute consultation call or WhatsApp chat.',
          score: 1,
        },
      ],
    };
  }

  const primary = chunks[0];
  const secondary = chunks.slice(1, 3);
  const suggestedServiceSlug = primary.serviceSlug;

  const formatContent = (chunk) => {
    if (chunk.category === 'faq' && chunk.content.includes('Answer:')) {
      const answerPart = chunk.content.split('Answer:')[1]?.trim();
      if (answerPart) return answerPart;
    }
    return chunk.content;
  };

  const parts = [`**${primary.title}**`, formatContent(primary)];

  if (secondary.length > 0) {
    const extraBullets = secondary
      .filter((item) => item.docId !== primary.docId)
      .map((item) => `- **${item.title}:** ${formatContent(item)}`);

    if (extraBullets.length > 0) {
      parts.push('**Related Details:**\n' + extraBullets.join('\n'));
    }
  }

  if (/\b(price|cost|quote|hire|start|contact|build|need|want|project)\b/i.test(query)) {
    parts.push('Ready to discuss your project? Visit our [Contact](/contact) page for a free proposal.');
  }

  return {
    reply: parts.join('\n\n'),
    citations: buildCitations(chunks),
    suggestedServiceSlug,
  };
}
