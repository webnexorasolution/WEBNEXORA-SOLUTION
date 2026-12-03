export type KnowledgeCategory =
  | 'studio'
  | 'service'
  | 'process'
  | 'project'
  | 'pricing'
  | 'maintenance'
  | 'faq'
  | 'contact';

export interface KnowledgeDocument {
  id: string;
  title: string;
  category: KnowledgeCategory;
  url: string;
  sectionLabel: string;
  content: string;
  keywords: string[];
  serviceSlug?: string;
}

export interface KnowledgeChunk {
  id: string;
  docId: string;
  title: string;
  category: KnowledgeCategory;
  url: string;
  sectionLabel: string;
  content: string;
  keywords: string[];
  serviceSlug?: string;
  tokens: string[];
  titleTokens: string[];
  termFreq: Record<string, number>;
}

export interface RetrievedChunk {
  id: string;
  docId: string;
  title: string;
  category: KnowledgeCategory;
  url: string;
  sectionLabel: string;
  content: string;
  score: number;
  snippet: string;
  serviceSlug?: string;
}

export interface ChatCitation {
  id: string;
  title: string;
  url: string;
  category: KnowledgeCategory;
  sectionLabel: string;
  snippet: string;
  score: number;
}

export type ChatMode = 'openrouter' | 'gemini' | 'local-rag';

export interface ChatHistoryMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: ChatCitation[];
  mode?: ChatMode;
  model?: string;
  suggestedServiceSlug?: string;
  createdAt: string;
  isError?: boolean;
}

export interface ChatApiResponse {
  ok: boolean;
  reply?: string;
  citations?: ChatCitation[];
  mode?: ChatMode;
  model?: string;
  retrievedCount?: number;
  suggestedServiceSlug?: string;
  error?: string;
}
