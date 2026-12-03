import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { site } from '@/config/site';
import { cn } from '@/lib/utils';
import {
  IconArrowUpRight,
  IconBookOpen,
  IconChatAssistant,
  IconClose,
  IconRotateCcw,
  IconSend,
  IconSparkles,
} from '@/components/icons';
import { FormattedMessage } from './FormattedMessage';
import { useStudioChat } from './useStudioChat';

const STARTER_PROMPTS = [
  'What services does Webnexora offer?',
  'Do you build Razorpay e-commerce stores?',
  'How does your 5-step process work?',
  'What does website maintenance include?',
];

export const ChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [expandedSourcesId, setExpandedSourcesId] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { messages, isLoading, activeMode, activeModel, sendMessage, clearChat } =
    useStudioChat();

  const scrollEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const hasWhatsApp =
    Boolean(site.features.whatsappButton) &&
    Boolean(site.contact.whatsapp && site.contact.whatsapp.trim() !== '');

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  }, [messages, isLoading, isOpen, prefersReducedMotion]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 120);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (!site.features.chatbot) {
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    const text = input;
    setInput('');
    void sendMessage(text);
  };

  const hasUserMessages = messages.some((m) => m.role === 'user');
  const modeLabel =
    activeMode === 'openrouter'
      ? `OPENROUTER · RAG`
      : activeMode === 'gemini'
      ? 'GEMINI · RAG'
      : activeMode === 'local-rag'
      ? 'LOCAL RAG'
      : 'RAG READY';

  return (
    <div
      className={cn(
        'fixed right-4 sm:right-6 z-50 flex flex-col items-end',
        hasWhatsApp ? 'bottom-24' : 'bottom-6'
      )}
    >
      <AnimatePresence>
        {isOpen && (
          <motion.section
            role="dialog"
            aria-label="Webnexora Studio Assistant"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mb-3 w-[calc(100vw-2rem)] sm:w-[410px] h-[min(600px,calc(100vh-7rem))] flex flex-col border border-line bg-[#0c0c0e]/95 backdrop-blur-xl shadow-[0_24px_60px_rgba(0,0,0,0.75)] relative"
          >
            {/* Gold Editorial Corner Accents */}
            <span
              className="pointer-events-none absolute -top-px -left-px w-2.5 h-2.5 border-t border-l border-accent"
              aria-hidden="true"
            />
            <span
              className="pointer-events-none absolute -bottom-px -right-px w-2.5 h-2.5 border-b border-r border-accent"
              aria-hidden="true"
            />

            {/* Header */}
            <header className="px-4 py-3.5 border-b border-line bg-[#141418] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 border border-accent/60 bg-accent/10 flex items-center justify-center text-accent shrink-0">
                  <IconSparkles size={16} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="font-editorial text-sm font-bold text-text tracking-wide truncate">
                      Studio Assistant
                    </h2>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                  </div>
                  <p
                    className="font-mono text-[9px] tracking-widest uppercase text-muted truncate"
                    title={activeModel || 'Webnexora Knowledge Grounding'}
                  >
                    {modeLabel}
                    {activeModel ? ` · ${activeModel.split('/').pop()}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {hasUserMessages && (
                  <button
                    type="button"
                    onClick={clearChat}
                    aria-label="Reset conversation"
                    title="Reset conversation"
                    className="p-1.5 text-muted hover:text-accent border border-transparent hover:border-line transition-colors"
                  >
                    <IconRotateCcw size={15} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close studio assistant"
                  className="p-1.5 text-muted hover:text-text border border-transparent hover:border-line transition-colors"
                >
                  <IconClose size={16} />
                </button>
              </div>
            </header>

            {/* Message Feed */}
            <div
              className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-editorial-grain"
              aria-live="polite"
            >
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                const showSources = expandedSourcesId === msg.id;

                return (
                  <div
                    key={msg.id}
                    className={cn('flex flex-col gap-2', isUser ? 'items-end' : 'items-start')}
                  >
                    <div
                      className={cn(
                        'max-w-[90%] px-3.5 py-3 border',
                        isUser
                          ? 'bg-accent/10 border-accent/40 text-text'
                          : msg.isError
                          ? 'bg-red-500/10 border-red-400/40 text-red-200'
                          : 'bg-[#141418] border-line text-text'
                      )}
                    >
                      <div className="flex items-center justify-between gap-3 mb-1.5">
                        <span className="font-mono text-[9px] tracking-widest uppercase text-accent">
                          {isUser ? 'YOU' : 'WEBNEXORA AI'}
                        </span>
                        {!isUser && msg.mode && (
                          <span className="font-mono text-[9px] tracking-wider uppercase text-muted">
                            {msg.mode === 'local-rag' ? 'LOCAL INDEX' : 'GROUNDED'}
                          </span>
                        )}
                      </div>

                      <FormattedMessage
                        content={msg.content}
                        onNavigate={() => setIsOpen(false)}
                      />

                      {/* Grounded Citations */}
                      {!isUser && msg.citations && msg.citations.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-line/70 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 font-mono text-[9px] tracking-widest uppercase text-muted">
                              <IconBookOpen size={11} className="text-accent" />
                              Sources ({msg.citations.length})
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedSourcesId(showSources ? null : msg.id)
                              }
                              className="font-mono text-[9px] tracking-wider uppercase text-accent hover:underline"
                            >
                              {showSources ? 'Hide Snippets' : 'Inspect RAG'}
                            </button>
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {msg.citations.map((cit) => (
                              <Link
                                key={cit.id}
                                to={cit.url}
                                onClick={() => setIsOpen(false)}
                                className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-mono bg-white/[0.03] hover:bg-accent/10 border border-line hover:border-accent/50 text-text/90 hover:text-accent transition-colors"
                              >
                                <span className="truncate max-w-[175px]">{cit.title}</span>
                                <IconArrowUpRight size={10} className="shrink-0" />
                              </Link>
                            ))}
                          </div>

                          {showSources && (
                            <div className="space-y-1.5 pt-1">
                              {msg.citations.map((cit) => (
                                <div
                                  key={`${cit.id}-snippet`}
                                  className="p-2 bg-[#0c0c0e] border border-line/60 text-[11px] text-muted leading-snug"
                                >
                                  <div className="flex items-center justify-between font-mono text-[9px] text-accent mb-0.5">
                                    <span>{cit.sectionLabel}</span>
                                    <span>SCORE {Math.round(cit.score * 100)}%</span>
                                  </div>
                                  <p>{cit.snippet}</p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Quick Project Handoff */}
                      {!isUser && msg.suggestedServiceSlug && (
                        <div className="mt-2.5 pt-2 border-t border-line/50 flex items-center justify-between">
                          <Link
                            to={`/contact?service=${msg.suggestedServiceSlug}`}
                            onClick={() => setIsOpen(false)}
                            className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-widest uppercase text-accent hover:text-accent-hover transition-colors"
                          >
                            <span>Request Quote for This Service</span>
                            <IconArrowUpRight size={12} />
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Suggested Starter Prompts */}
              {!hasUserMessages && !isLoading && (
                <div className="pt-1 space-y-2">
                  <p className="font-mono text-[9px] tracking-widest uppercase text-muted">
                    SUGGESTED QUESTIONS
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void sendMessage(prompt)}
                        className="text-left px-3 py-2 text-xs font-body text-text/90 bg-[#141418] hover:bg-accent/10 border border-line hover:border-accent/50 transition-colors flex items-center justify-between gap-2 group"
                      >
                        <span>{prompt}</span>
                        <IconArrowUpRight
                          size={13}
                          className="text-muted group-hover:text-accent shrink-0 transition-colors"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Loading Indicator */}
              {isLoading && (
                <div className="flex items-start">
                  <div className="px-3.5 py-2.5 bg-[#141418] border border-line flex items-center gap-2">
                    <span className="font-mono text-[10px] tracking-widest uppercase text-accent">
                      Searching studio knowledge
                    </span>
                    <span className="flex items-center gap-1" aria-hidden="true">
                      <span className="w-1 h-1 rounded-full bg-accent animate-pulse" />
                      <span className="w-1 h-1 rounded-full bg-accent animate-pulse [animation-delay:150ms]" />
                      <span className="w-1 h-1 rounded-full bg-accent animate-pulse [animation-delay:300ms]" />
                    </span>
                  </div>
                </div>
              )}

              <div ref={scrollEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="p-3 border-t border-line bg-[#141418] shrink-0"
            >
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={1000}
                  placeholder="Ask about services, process, or tech..."
                  aria-label="Ask Webnexora Studio Assistant"
                  className="flex-1 bg-[#0c0c0e] border border-line focus:border-accent px-3 py-2.5 text-xs text-text placeholder:text-muted/70 focus:outline-none font-body"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  aria-label="Send message"
                  className="px-3.5 py-2.5 btn-editorial-gold disabled:opacity-35 disabled:pointer-events-none flex items-center justify-center shrink-0"
                >
                  <IconSend size={15} />
                </button>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[9px] font-mono tracking-wider text-muted/80 uppercase">
                <span>Grounded in Webnexora docs</span>
                <Link
                  to="/contact"
                  onClick={() => setIsOpen(false)}
                  className="hover:text-accent transition-colors"
                >
                  Direct Contact →
                </Link>
              </div>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating Editorial Launcher Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close Webnexora Studio Assistant' : 'Open Webnexora Studio Assistant'}
        className={cn(
          'group flex items-center gap-2.5 px-4 py-3 border shadow-[0_12px_36px_rgba(0,0,0,0.6)] transition-all duration-300 cursor-pointer',
          isOpen
            ? 'bg-[#141418] border-accent text-accent'
            : 'btn-editorial-gold border-accent/80'
        )}
      >
        {isOpen ? (
          <IconClose size={18} />
        ) : (
          <IconChatAssistant size={18} />
        )}
        <span className="font-mono text-[11px] font-bold tracking-widest uppercase">
          {isOpen ? 'Close' : 'Ask Studio'}
        </span>
      </button>
    </div>
  );
};
