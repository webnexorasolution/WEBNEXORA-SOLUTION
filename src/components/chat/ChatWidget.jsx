import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import FormattedMessage from './FormattedMessage';
import { useStudioChat } from './useStudioChat';
import './ChatWidget.css';

const STARTER_PROMPTS = [
  'What services does Webnexora offer?',
  'Do you build iOS & Android apps with Capacitor?',
  'How long does a website take and how do we start?',
  'Explain your 6-step working process',
];

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [expandedSourcesId, setExpandedSourcesId] = useState(null);
  const { messages, isLoading, activeMode, activeModel, sendMessage, clearChat } =
    useStudioChat();

  const scrollEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 100);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    const text = input;
    setInput('');
    void sendMessage(text);
  };

  const hasUserMessages = messages.some((m) => m.role === 'user');
  const modeLabel =
    activeMode === 'openrouter'
      ? `OPENROUTER · RAG${activeModel ? ` · ${activeModel.split('/').pop()}` : ''}`
      : activeMode === 'gemini'
      ? 'GEMINI · RAG'
      : activeMode === 'local-rag'
      ? 'LOCAL RAG'
      : 'SUPABASE + AI RAG';

  return (
    <div className="wn-chat-root">
      {isOpen && (
        <section
          className="wn-chat-panel"
          role="dialog"
          aria-label="Webnexora AI Assistant"
        >
          <header className="wn-chat-header">
            <div className="wn-chat-header-left">
              <div className="wn-chat-avatar">
                <Sparkles size={17} strokeWidth={2.4} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div className="wn-chat-title-row">
                  <h3>Webnexora AI</h3>
                  <span className="wn-chat-live-dot" />
                </div>
                <div className="wn-chat-mode-label" title={modeLabel}>
                  {modeLabel}
                </div>
              </div>
            </div>

            <div className="wn-chat-header-actions">
              {hasUserMessages && (
                <button
                  type="button"
                  className="wn-chat-icon-btn"
                  onClick={clearChat}
                  aria-label="Reset conversation"
                  title="Reset conversation"
                >
                  <RotateCcw size={14} />
                </button>
              )}
              <button
                type="button"
                className="wn-chat-icon-btn"
                onClick={() => setIsOpen(false)}
                aria-label="Close assistant"
                title="Close"
              >
                <X size={16} />
              </button>
            </div>
          </header>

          <div className="wn-chat-feed" aria-live="polite">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              const showSources = expandedSourcesId === msg.id;

              return (
                <div
                  key={msg.id}
                  className={`wn-chat-row ${isUser ? 'user' : 'assistant'}`}
                >
                  <div
                    className={`wn-chat-bubble ${isUser ? 'user' : 'assistant'} ${
                      msg.isError ? 'error' : ''
                    }`}
                  >
                    <div className="wn-chat-meta">
                      <span>{isUser ? 'YOU' : 'WEBNEXORA AI'}</span>
                      {!isUser && msg.mode && (
                        <span>{msg.mode === 'local-rag' ? 'LOCAL INDEX' : 'RAG GROUNDED'}</span>
                      )}
                    </div>

                    <FormattedMessage
                      content={msg.content}
                      onNavigate={() => setIsOpen(false)}
                    />

                    {!isUser && msg.citations && msg.citations.length > 0 && (
                      <div className="wn-chat-sources">
                        <div className="wn-chat-sources-head">
                          <span>
                            <BookOpen size={12} /> Sources ({msg.citations.length})
                          </span>
                          <button
                            type="button"
                            className="wn-chat-inspect-btn"
                            onClick={() =>
                              setExpandedSourcesId(showSources ? null : msg.id)
                            }
                          >
                            {showSources ? 'Hide RAG' : 'Inspect RAG'}
                          </button>
                        </div>

                        <div className="wn-chat-citations-list">
                          {msg.citations.map((cit) => (
                            <Link
                              key={cit.id}
                              to={cit.url}
                              onClick={() => setIsOpen(false)}
                              className="wn-chat-citation-pill"
                            >
                              <span>{cit.title}</span>
                              <ArrowUpRight size={11} />
                            </Link>
                          ))}
                        </div>

                        {showSources && (
                          <div className="wn-chat-snippets">
                            {msg.citations.map((cit) => (
                              <div key={`${cit.id}-snip`} className="wn-chat-snippet-card">
                                <div className="wn-chat-snippet-top">
                                  <span>{cit.sectionLabel}</span>
                                  <span>SCORE {Math.round(cit.score * 100)}%</span>
                                </div>
                                <div>{cit.snippet}</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {!hasUserMessages && !isLoading && (
              <div className="wn-chat-starters">
                <div className="wn-chat-starters-label">Suggested Questions</div>
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="wn-chat-starter-btn"
                    onClick={() => void sendMessage(prompt)}
                  >
                    <span>{prompt}</span>
                    <ArrowUpRight size={14} />
                  </button>
                ))}
              </div>
            )}

            {isLoading && (
              <div className="wn-chat-row assistant">
                <div className="wn-chat-loading">
                  <Sparkles size={13} />
                  <span>Searching Webnexora knowledge...</span>
                </div>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          <form className="wn-chat-composer" onSubmit={handleSubmit}>
            <div className="wn-chat-input-row">
              <input
                ref={inputRef}
                type="text"
                className="wn-chat-input"
                maxLength={1000}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about services, timeline, or apps..."
                aria-label="Ask Webnexora AI"
              />
              <button
                type="submit"
                className="wn-chat-send-btn"
                disabled={!input.trim() || isLoading}
                aria-label="Send message"
              >
                <Send size={16} />
              </button>
            </div>
            <div className="wn-chat-footer-note">
              <span>Grounded in Webnexora docs</span>
              <Link to="/contact" onClick={() => setIsOpen(false)}>
                Get Free Proposal →
              </Link>
            </div>
          </form>
        </section>
      )}

      <button
        type="button"
        className={`wn-chat-launcher ${isOpen ? 'open' : ''}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close Webnexora AI Assistant' : 'Open Webnexora AI Assistant'}
      >
        <span className="wn-chat-launcher-badge">
          {isOpen ? <X size={15} strokeWidth={2.6} /> : <MessageSquare size={15} strokeWidth={2.5} />}
        </span>
        <span>{isOpen ? 'Close Chat' : 'Ask Webnexora AI'}</span>
      </button>
    </div>
  );
}
