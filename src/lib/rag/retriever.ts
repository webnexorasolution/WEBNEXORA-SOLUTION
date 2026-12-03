import { getKnowledgeChunks, tokenize } from './knowledgeBase';
import type { ChatCitation, KnowledgeChunk, RetrievedChunk } from './types';

function computeIdf(chunks: KnowledgeChunk[]): Record<string, number> {
  const docFreq: Record<string, number> = {};
  const totalDocs = chunks.length || 1;

  for (const chunk of chunks) {
    const uniqueTokens = new Set(chunk.tokens);
    for (const token of uniqueTokens) {
      docFreq[token] = (docFreq[token] ?? 0) + 1;
    }
  }

  const idf: Record<string, number> = {};
  for (const [token, df] of Object.entries(docFreq)) {
    idf[token] = Math.log(1 + (totalDocs - df + 0.5) / (df + 0.5));
  }
  return idf;
}

function makeSnippet(content: string, maxLength = 150): string {
  const clean = content.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength - 1).trimEnd()}…`;
}

/**
 * Hybrid BM25 + metadata boost + bigram overlap retriever over Webnexora's knowledge chunks.
 */
export function retrieveRelevantChunks(
  query: string,
  topK = 5,
  chunks: KnowledgeChunk[] = getKnowledgeChunks()
): RetrievedChunk[] {
  const trimmed = query.trim();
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

  // Build query bigrams from non-expanded tokens for exact phrase precision
  const queryBigrams: string[] = [];
  for (let i = 0; i < exactQueryTokens.length - 1; i++) {
    queryBigrams.push(`${exactQueryTokens[i]} ${exactQueryTokens[i + 1]}`);
  }

  const scored: RetrievedChunk[] = [];

  for (const chunk of chunks) {
    let bm25 = 0;
    const docLen = Math.max(chunk.tokens.length, 1);

    for (const qToken of queryTokenSet) {
      const tf = chunk.termFreq[qToken] ?? 0;
      if (tf === 0) continue;

      const tokenIdf = idf[qToken] ?? 0.5;
      const numerator = tf * (k1 + 1);
      const denominator = tf + k1 * (1 - b + b * (docLen / avgDocLen));
      const exactWeight = exactQueryTokens.includes(qToken) ? 1.0 : 0.55;
      bm25 += tokenIdf * (numerator / denominator) * exactWeight;
    }

    if (bm25 <= 0) continue;

    // Title & keyword match boost
    let titleMatches = 0;
    const titleSet = new Set(chunk.titleTokens);
    for (const qToken of exactQueryTokens) {
      if (titleSet.has(qToken)) titleMatches++;
    }
    const titleBoost = titleMatches * 0.85;

    // Bigram phrase bonus
    const normalizedContent = chunk.tokens.join(' ');
    let bigramBonus = 0;
    for (const bg of queryBigrams) {
      if (normalizedContent.includes(bg)) bigramBonus += 0.9;
    }

    // FAQ direct match boost when query sounds like a question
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

  // Normalize relative confidence to 0..1 while discarding very weak tail matches
  return top
    .map((item) => ({
      ...item,
      score: Number(Math.min(0.99, Math.max(0.15, item.score / Math.max(maxScore, 1))).toFixed(2)),
    }))
    .filter((item, idx) => idx === 0 || item.score >= 0.28);
}

/**
 * Deduplicates retrieved chunks by URL/title into clean UI citation pills.
 */
export function buildCitations(chunks: RetrievedChunk[]): ChatCitation[] {
  const seen = new Set<string>();
  const citations: ChatCitation[] = [];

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

/**
 * Builds the strict RAG grounding instruction for Gemini so answers stay factual.
 */
export function buildGroundedSystemPrompt(chunks: RetrievedChunk[]): string {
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
    'You are the official Studio Assistant for Webnexora Solution, a web design, web development, and website management agency based in Sasaram, Bihar, India.',
    'STRICT GROUNDING RULES:',
    '1. Answer ONLY using the verified Webnexora Solution context provided below. Do NOT invent prices, timelines, team sizes, awards, emails, phone numbers, client names, or guarantees that are not explicitly in the context.',
    '2. Keep responses concise, helpful, and structured (short paragraphs or bullet points).',
    '3. If the context mentions a Sample Concept project, clearly note that it is a sample concept.',
    '4. If the retrieved context does not contain enough information to answer a question, politely state that and direct the visitor to share their project details on the Contact page (/contact).',
    '5. When relevant, naturally mention the matching page or service name, or link using [Page Name](/route). Do not use markdown horizontal rules (---).',
    '6. Always provide a complete, direct answer covering every part of the user question found in the context.',
    '',
    'RETRIEVED WEBNEXORA CONTEXT:',
    contextBlock,
  ].join('\n');
}

/**
 * Deterministic, zero-hallucination local RAG synthesizer used when GEMINI_API_KEY is not configured
 * or when running offline / static-only fallback.
 */
export function buildLocalRagResponse(
  query: string,
  chunks: RetrievedChunk[]
): { reply: string; citations: ChatCitation[]; suggestedServiceSlug?: string } {
  if (chunks.length === 0) {
    return {
      reply:
        "I couldn't find an exact match for that in Webnexora Solution's studio knowledge base. We specialize in Website Design & Development, Business Websites, E-Commerce, Portfolios, Custom Web Applications, Redesigns, and Website Maintenance.\n\nIf you have specific project requirements or would like a tailored quote, please share your idea on our Contact page.",
      citations: [
        {
          id: 'fallback-contact',
          title: 'Contact Webnexora Solution',
          url: '/contact',
          category: 'contact',
          sectionLabel: '05 / CONTACT',
          snippet: 'Share your project idea, requirements, and goals for a no-obligation proposal.',
          score: 1,
        },
      ],
    };
  }

  const primary = chunks[0];
  const secondary = chunks.slice(1, 3);
  const suggestedServiceSlug = chunks.find((c) => c.serviceSlug)?.serviceSlug;

  // Format FAQ chunks cleanly
  const formatContent = (chunk: RetrievedChunk): string => {
    if (chunk.category === 'faq' && chunk.content.includes('Answer:')) {
      const answerPart = chunk.content.split('Answer:')[1]?.trim();
      if (answerPart) return answerPart;
    }
    return chunk.content;
  };

  const parts: string[] = [];
  parts.push(`**${primary.title}**`);
  parts.push(formatContent(primary));

  if (secondary.length > 0) {
    const extraBullets = secondary
      .filter((item) => item.docId !== primary.docId)
      .map((item) => `- **${item.title}:** ${formatContent(item)}`);

    if (extraBullets.length > 0) {
      parts.push('**Related Studio Details:**\n' + extraBullets.join('\n'));
    }
  }

  const asksForQuoteOrContact = /\b(price|cost|quote|hire|start|contact|build|need|want|project)\b/i.test(query);
  if (asksForQuoteOrContact) {
    parts.push(
      'To discuss exact scope and a custom proposal, you can reach us directly via the **Contact** page.'
    );
  }

  return {
    reply: parts.join('\n\n'),
    citations: buildCitations(chunks),
    suggestedServiceSlug,
  };
}
