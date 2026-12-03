import { services } from '../../content/services';
import { projects } from '../../content/projects';
import { processSteps } from '../../content/process';
import { customKnowledgeDocs } from '../../content/knowledgeDocs';
import type { KnowledgeChunk, KnowledgeDocument } from './types';

const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'has', 'have',
  'how', 'i', 'in', 'is', 'it', 'its', 'me', 'my', 'of', 'on', 'or', 'our', 'that',
  'the', 'their', 'this', 'to', 'us', 'we', 'what', 'when', 'where', 'which', 'who',
  'why', 'will', 'with', 'you', 'your', 'can', 'do', 'does', 'if', 'into', 'more',
  'about', 'tell', 'please', 'could', 'would', 'should', 'any', 'all', 'also',
]);

const SYNONYMS: Record<string, string[]> = {
  price: ['pricing', 'cost', 'quote', 'budget', 'fee', 'rates'],
  pricing: ['price', 'cost', 'quote', 'budget', 'proposal'],
  cost: ['pricing', 'price', 'quote', 'budget', 'affordable'],
  quote: ['pricing', 'proposal', 'estimate', 'contact'],
  ecommerce: ['store', 'shop', 'catalog', 'cart', 'checkout', 'payment', 'razorpay', 'upi', 'stripe'],
  store: ['ecommerce', 'shop', 'catalog', 'checkout'],
  shop: ['ecommerce', 'store', 'retail', 'catalog'],
  payment: ['razorpay', 'cashfree', 'stripe', 'upi', 'checkout', 'ecommerce'],
  razorpay: ['payment', 'ecommerce', 'checkout', 'gateway'],
  maintenance: ['support', 'update', 'backup', 'security', 'care', 'manage'],
  support: ['maintenance', 'help', 'troubleshooting', 'after', 'launch'],
  redesign: ['optimize', 'modernize', 'outdated', 'slow', 'revamp', 'speed'],
  slow: ['speed', 'performance', 'redesign', 'optimization'],
  app: ['application', 'webapp', 'dashboard', 'portal', 'workflow', 'software'],
  webapp: ['application', 'dashboard', 'portal', 'custom'],
  portfolio: ['personal', 'showcase', 'freelancer', 'gallery', 'work'],
  location: ['address', 'sasaram', 'bihar', 'india', 'where', 'office'],
  where: ['location', 'address', 'sasaram', 'bihar'],
  process: ['steps', 'workflow', 'timeline', 'discover', 'launch', 'approach'],
  contact: ['hire', 'reach', 'inquiry', 'enquiry', 'email', 'whatsapp', 'start'],
  blog: ['articles', 'guides', 'insights'],
};

export function normalizeToken(raw: string): string {
  let token = raw.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!token) return '';
  if (token.length > 4) {
    if (token.endsWith('ies')) token = token.slice(0, -3) + 'y';
    else if (token.endsWith('ing')) token = token.slice(0, -3);
    else if (token.endsWith('ers')) token = token.slice(0, -3);
    else if (token.endsWith('es') && !token.endsWith('ses')) token = token.slice(0, -2);
    else if (token.endsWith('s') && !token.endsWith('ss')) token = token.slice(0, -1);
  }
  return token;
}

export function tokenize(text: string, expandSynonyms = false): string[] {
  const rawWords = text
    .toLowerCase()
    .replace(/[-_/]/g, ' ')
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

  const tokens: string[] = [];
  for (const word of rawWords) {
    if (STOPWORDS.has(word) || word.length < 2) continue;
    const norm = normalizeToken(word);
    if (!norm || STOPWORDS.has(norm)) continue;
    tokens.push(norm);

    if (expandSynonyms) {
      const extra = SYNONYMS[word] ?? SYNONYMS[norm];
      if (extra) {
        for (const syn of extra) {
          const synNorm = normalizeToken(syn);
          if (synNorm) tokens.push(synNorm);
        }
      }
    }
  }
  return tokens;
}

/**
 * Builds the complete Webnexora Solution knowledge corpus directly from typed website content.
 */
export function buildKnowledgeDocuments(): KnowledgeDocument[] {
  const docs: KnowledgeDocument[] = [...customKnowledgeDocs];

  // Index each service: overview + process + individual FAQs
  for (const service of services) {
    const url = `/services/${service.slug}`;

    docs.push({
      id: `service-overview-${service.slug}`,
      title: service.title,
      category: 'service',
      url,
      sectionLabel: 'SERVICE',
      serviceSlug: service.slug,
      keywords: [
        service.slug.replace(/-/g, ' '),
        service.title,
        ...service.goodFor,
      ],
      content: `${service.title}: ${service.fullDescription} Ideal for: ${service.goodFor.join(', ')}. Included deliverables: ${service.whatsIncluded.join('; ')}.`,
    });

    docs.push({
      id: `service-process-${service.slug}`,
      title: `${service.title} — Delivery Workflow`,
      category: 'service',
      url,
      sectionLabel: 'SERVICE WORKFLOW',
      serviceSlug: service.slug,
      keywords: [service.title, 'process', 'workflow', 'steps', 'how'],
      content: `How Webnexora delivers ${service.title}: ${service.processSummary
        .map((p) => `${p.step}: ${p.description}`)
        .join(' ')}`,
    });

    service.faqs.forEach((faq, idx) => {
      docs.push({
        id: `service-faq-${service.slug}-${idx + 1}`,
        title: `${service.title} — FAQ`,
        category: 'faq',
        url,
        sectionLabel: 'FAQ',
        serviceSlug: service.slug,
        keywords: [service.title, faq.question],
        content: `Question: ${faq.question} Answer: ${faq.answer}`,
      });
    });
  }

  // Index 5-step agency process as both combined overview and individual steps
  docs.push({
    id: 'process-overview',
    title: '5-Step Project Process',
    category: 'process',
    url: '/',
    sectionLabel: '03 / PROCESS',
    keywords: ['process', 'steps', 'methodology', 'workflow', 'how we work', 'timeline'],
    content: `Webnexora Solution follows a structured 5-step process: ${processSteps
      .map((s) => `${s.number}. ${s.title} — ${s.summary} ${s.details}`)
      .join(' ')}`,
  });

  // Index portfolio / sample case studies
  for (const project of projects) {
    const sampleNote = project.isSample
      ? ' (Note: This is a clearly labeled Sample Concept case study showcasing Webnexora capabilities.)'
      : '';
    const caseStudyParts = project.caseStudy
      ? ` Challenge: ${project.caseStudy.challenge} Approach: ${project.caseStudy.approach}${
          project.caseStudy.outcome ? ` Outcome: ${project.caseStudy.outcome}` : ''
        }`
      : '';

    docs.push({
      id: `project-${project.slug}`,
      title: project.name,
      category: 'project',
      url: `/portfolio/${project.slug}`,
      sectionLabel: project.isSample ? 'SAMPLE WORK' : 'CASE STUDY',
      keywords: [project.name, project.category, ...project.technologies, 'portfolio', 'work', 'example'],
      content: `${project.name} (${project.category} category)${sampleNote}: ${project.summary} ${
        project.description ?? ''
      } Technologies: ${project.technologies.join(', ')}.${caseStudyParts}`,
    });
  }

  return docs;
}

function splitIntoChunks(text: string, maxChars = 1100): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return [clean];

  const sentences = clean.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [clean];
  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    if ((current + sentence).trim().length > maxChars && current.trim().length > 0) {
      chunks.push(current.trim());
      current = sentence;
    } else {
      current += sentence;
    }
  }
  if (current.trim().length > 0) {
    chunks.push(current.trim());
  }
  return chunks;
}

export function buildKnowledgeChunks(docs: KnowledgeDocument[]): KnowledgeChunk[] {
  const chunks: KnowledgeChunk[] = [];

  for (const doc of docs) {
    const parts = splitIntoChunks(doc.content);
    const titleTokens = tokenize(`${doc.title} ${doc.keywords.join(' ')} ${doc.sectionLabel}`, false);

    parts.forEach((part, index) => {
      const tokens = tokenize(`${doc.title} ${doc.keywords.join(' ')} ${part}`, false);
      const termFreq: Record<string, number> = {};
      for (const t of tokens) {
        termFreq[t] = (termFreq[t] ?? 0) + 1;
      }

      chunks.push({
        id: parts.length > 1 ? `${doc.id}#${index + 1}` : doc.id,
        docId: doc.id,
        title: doc.title,
        category: doc.category,
        url: doc.url,
        sectionLabel: doc.sectionLabel,
        content: part,
        keywords: doc.keywords,
        serviceSlug: doc.serviceSlug,
        tokens,
        titleTokens,
        termFreq,
      });
    });
  }

  return chunks;
}

let cachedChunks: KnowledgeChunk[] | null = null;

export function getKnowledgeChunks(): KnowledgeChunk[] {
  if (!cachedChunks) {
    cachedChunks = buildKnowledgeChunks(buildKnowledgeDocuments());
  }
  return cachedChunks;
}
