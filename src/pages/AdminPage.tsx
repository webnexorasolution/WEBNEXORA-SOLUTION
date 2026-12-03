import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageLayout } from '@/components/layout/PageLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import {
  IconArrowUpRight,
  IconBookOpen,
  IconCheck,
  IconClose,
  IconRotateCcw,
  IconShield,
  IconSparkles,
} from '@/components/icons';
import type { KnowledgeCategory } from '@/lib/rag/types';

interface AdminStats {
  ragDocumentsCount: number;
  customDocsCount: number;
  chatMessagesCount: number;
  uniqueSessionsCount: number;
}

interface AdminRagDoc {
  id: string;
  docId: string;
  title: string;
  category: string;
  url: string;
  sectionLabel: string;
  content: string;
  keywords: string[];
  isCustom: boolean;
  updatedAt: string | null;
}

interface AdminChatMessage {
  id: string;
  sessionId: string;
  role: 'user' | 'assistant';
  content: string;
  mode: string | null;
  model: string | null;
  citations: Array<{ title?: string; url?: string }>;
  retrievedCount: number;
  createdAt: string;
}

const CATEGORY_OPTIONS: Array<{ value: KnowledgeCategory; label: string }> = [
  { value: 'faq', label: 'FAQ' },
  { value: 'service', label: 'Service' },
  { value: 'pricing', label: 'Pricing' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'studio', label: 'Studio Info' },
  { value: 'process', label: 'Process' },
  { value: 'project', label: 'Portfolio / Project' },
  { value: 'contact', label: 'Contact' },
];

export const AdminPage: React.FC = () => {
  const [checkingSession, setCheckingSession] = useState(true);
  const [isConfigured, setIsConfigured] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string>('');

  // Login form state
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<'rag' | 'logs'>('rag');
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [dbConnected, setDbConnected] = useState(false);
  const [stats, setStats] = useState<AdminStats>({
    ragDocumentsCount: 0,
    customDocsCount: 0,
    chatMessagesCount: 0,
    uniqueSessionsCount: 0,
  });
  const [ragDocs, setRagDocs] = useState<AdminRagDoc[]>([]);
  const [chatMessages, setChatMessages] = useState<AdminChatMessage[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  // Add Knowledge Doc form
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState<KnowledgeCategory>('faq');
  const [docUrl, setDocUrl] = useState('/services');
  const [docSection, setDocSection] = useState('STUDIO FAQ');
  const [docKeywords, setDocKeywords] = useState('');
  const [docContent, setDocContent] = useState('');
  const [savingDoc, setSavingDoc] = useState(false);

  const loadOverview = useCallback(async () => {
    setLoadingOverview(true);
    setActionError(null);
    try {
      const res = await fetch('/api/admin?action=overview', { credentials: 'include' });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        if (res.status === 401) {
          setAuthenticated(false);
        }
        setActionError(data.error || 'Failed to load studio overview.');
        return;
      }
      setDbConnected(Boolean(data.dbConnected));
      setStats(data.stats);
      setRagDocs(data.ragDocuments || []);
      setChatMessages(data.chatMessages || []);
    } catch {
      setActionError('Unable to reach /api/admin endpoint.');
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  const checkSession = useCallback(async () => {
    setCheckingSession(true);
    try {
      const res = await fetch('/api/admin?action=session', { credentials: 'include' });
      const data = await res.json();
      setIsConfigured(data.configured !== false);
      if (data.authenticated) {
        setAuthenticated(true);
        setAdminEmail(data.email || '');
        await loadOverview();
      } else {
        setAuthenticated(false);
      }
    } catch {
      setLoginError('Unable to verify admin session with server.');
    } finally {
      setCheckingSession(false);
    }
  }, [loadOverview]);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin?action=login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: emailInput.trim(),
          password: passwordInput,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setLoginError(data.error || 'Invalid credentials.');
        return;
      }
      setAuthenticated(true);
      setAdminEmail(data.email || emailInput.trim());
      setPasswordInput('');
      await loadOverview();
    } catch {
      setLoginError('Could not reach authentication server.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin?action=logout', {
      method: 'POST',
      credentials: 'include',
    }).catch(() => {});
    setAuthenticated(false);
    setAdminEmail('');
    setRagDocs([]);
    setChatMessages([]);
  };

  const handleSyncDocs = async () => {
    setSyncing(true);
    setStatusNotice(null);
    setActionError(null);
    try {
      const res = await fetch('/api/admin?action=sync-docs', {
        method: 'POST',
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setActionError(data.error || 'Failed to sync built-in knowledge.');
        return;
      }
      setStatusNotice(`Synced ${data.syncedCount} built-in site chunks to Supabase.`);
      await loadOverview();
    } catch {
      setActionError('Sync request failed.');
    } finally {
      setSyncing(false);
    }
  };

  const handleAddDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingDoc(true);
    setStatusNotice(null);
    setActionError(null);
    try {
      const keywordsList = docKeywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean);

      const res = await fetch('/api/admin?action=add-doc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          title: docTitle.trim(),
          category: docCategory,
          url: docUrl.trim(),
          sectionLabel: docSection.trim(),
          keywords: keywordsList,
          content: docContent.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setActionError(data.error || 'Failed to save knowledge document.');
        return;
      }
      setDocTitle('');
      setDocKeywords('');
      setDocContent('');
      setStatusNotice('Knowledge document saved to Supabase and live in RAG search.');
      await loadOverview();
    } catch {
      setActionError('Save request failed.');
    } finally {
      setSavingDoc(false);
    }
  };

  const handleDeleteDoc = async (id: string) => {
    setStatusNotice(null);
    setActionError(null);
    try {
      const res = await fetch(
        `/api/admin?action=delete-doc&id=${encodeURIComponent(id)}`,
        {
          method: 'DELETE',
          credentials: 'include',
        }
      );
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setActionError(data.error || 'Failed to delete document.');
        return;
      }
      setStatusNotice(`Removed "${id}" from Supabase rag_documents.`);
      await loadOverview();
    } catch {
      setActionError('Delete request failed.');
    }
  };

  const filteredDocs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return ragDocs;
    return ragDocs.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.content.toLowerCase().includes(q) ||
        d.url.toLowerCase().includes(q)
    );
  }, [ragDocs, searchTerm]);

  return (
    <PageLayout>
      <section className="py-16 lg:py-24 max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-line">
          <div className="space-y-2">
            <Badge variant="accent">STUDIO CONSOLE // ADMIN</Badge>
            <h1 className="font-editorial text-3xl sm:text-5xl text-text font-bold tracking-tight">
              ADMIN & RAG <span className="italic font-normal text-accent">CONSOLE.</span>
            </h1>
            <p className="text-sm text-muted font-body">
              Manage Supabase RAG knowledge documents and review Studio Assistant conversations.
            </p>
          </div>

          {authenticated && (
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs text-muted border border-line px-3 py-2 bg-[#141418]">
                {adminEmail}
              </span>
              <Button variant="secondary" size="sm" onClick={() => void loadOverview()}>
                <IconRotateCcw size={14} />
                <span>Refresh</span>
              </Button>
              <Button variant="outline" size="sm" onClick={() => void handleLogout()}>
                Sign Out
              </Button>
            </div>
          )}
        </div>

        {checkingSession ? (
          <div className="py-20 text-center font-mono text-xs tracking-widest uppercase text-muted">
            Verifying admin session...
          </div>
        ) : !authenticated ? (
          <div className="max-w-md mx-auto mt-14 editorial-frame p-8 sm:p-10 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 border border-accent/60 bg-accent/10 flex items-center justify-center text-accent">
                <IconShield size={20} />
              </div>
              <div>
                <h2 className="font-editorial text-2xl font-bold text-text">Studio Sign In</h2>
                <p className="font-mono text-[10px] tracking-widest uppercase text-muted">
                  Protected Server Session
                </p>
              </div>
            </div>

            {!isConfigured && (
              <div className="p-4 border border-amber-400/40 bg-amber-400/10 text-xs text-amber-200 leading-relaxed">
                Admin credentials are not configured on this server yet. Set{' '}
                <code className="font-mono text-accent">ADMIN_EMAIL</code> and{' '}
                <code className="font-mono text-accent">ADMIN_PASSWORD</code> in{' '}
                <code className="font-mono">.env.local</code> or Vercel Environment Variables.
              </div>
            )}

            {loginError && (
              <div
                role="alert"
                className="p-3.5 border border-rose-500/40 bg-rose-500/10 text-xs text-rose-300 font-mono"
              >
                {loginError}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-5">
              <Input
                label="Admin Email"
                name="email"
                type="email"
                required
                requiredIndicator
                autoComplete="email"
                placeholder="admin@webnexora.com"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
              />
              <Input
                label="Admin Password"
                name="password"
                type="password"
                required
                requiredIndicator
                autoComplete="current-password"
                placeholder="Enter server admin password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
              />
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={loggingIn}
                className="w-full"
              >
                {loggingIn ? 'Authenticating...' : 'Sign In to Studio Console'}
              </Button>
            </form>
          </div>
        ) : (
          <div className="mt-10 space-y-8">
            {/* KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 bg-[#141418] border border-line space-y-1">
                <p className="font-mono text-[10px] tracking-widest uppercase text-muted">
                  Indexed RAG Chunks
                </p>
                <p className="font-editorial text-3xl font-bold text-text">
                  {stats.ragDocumentsCount}
                </p>
              </div>
              <div className="p-5 bg-[#141418] border border-line space-y-1">
                <p className="font-mono text-[10px] tracking-widest uppercase text-muted">
                  Custom Studio Docs
                </p>
                <p className="font-editorial text-3xl font-bold text-accent">
                  {stats.customDocsCount}
                </p>
              </div>
              <div className="p-5 bg-[#141418] border border-line space-y-1">
                <p className="font-mono text-[10px] tracking-widest uppercase text-muted">
                  Chat Messages Logged
                </p>
                <p className="font-editorial text-3xl font-bold text-text">
                  {stats.chatMessagesCount}
                </p>
              </div>
              <div className="p-5 bg-[#141418] border border-line space-y-1">
                <p className="font-mono text-[10px] tracking-widest uppercase text-muted">
                  Database Status
                </p>
                <p className="font-mono text-sm font-bold pt-1 text-emerald-400">
                  {dbConnected ? 'SUPABASE CONNECTED' : 'LOCAL MEMORY ONLY'}
                </p>
                <p className="font-mono text-[10px] text-muted">
                  {stats.uniqueSessionsCount} unique chat sessions
                </p>
              </div>
            </div>

            {statusNotice && (
              <div className="p-3.5 border border-emerald-500/40 bg-emerald-500/10 text-xs text-emerald-200 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2">
                  <IconCheck size={14} className="text-emerald-400" />
                  {statusNotice}
                </span>
                <button
                  type="button"
                  onClick={() => setStatusNotice(null)}
                  className="text-muted hover:text-text"
                  aria-label="Dismiss notice"
                >
                  <IconClose size={14} />
                </button>
              </div>
            )}

            {actionError && (
              <div className="p-3.5 border border-rose-500/40 bg-rose-500/10 text-xs text-rose-200 font-mono">
                {actionError}
              </div>
            )}

            {/* Tabs + Sync Action */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
              <div className="flex items-center gap-2">
                <Button
                  variant={activeTab === 'rag' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setActiveTab('rag')}
                >
                  <IconBookOpen size={14} />
                  <span>RAG Knowledge Base ({ragDocs.length})</span>
                </Button>
                <Button
                  variant={activeTab === 'logs' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setActiveTab('logs')}
                >
                  <IconSparkles size={14} />
                  <span>Chat Logs ({chatMessages.length})</span>
                </Button>
              </div>

              <Button
                variant="outline"
                size="sm"
                disabled={syncing || !dbConnected}
                onClick={() => void handleSyncDocs()}
              >
                <IconRotateCcw size={14} />
                <span>{syncing ? 'Syncing...' : 'Re-Sync Built-in Site Docs'}</span>
              </Button>
            </div>

            {loadingOverview && ragDocs.length === 0 ? (
              <div className="py-12 text-center font-mono text-xs uppercase tracking-widest text-muted">
                Loading Supabase records...
              </div>
            ) : activeTab === 'rag' ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left: Add Knowledge Document */}
                <form
                  onSubmit={handleAddDoc}
                  className="lg:col-span-5 editorial-frame p-6 space-y-4"
                >
                  <div className="space-y-1 border-b border-line pb-3">
                    <span className="font-mono text-[10px] tracking-widest uppercase text-accent">
                      + ADD CUSTOM KNOWLEDGE
                    </span>
                    <h2 className="font-editorial text-xl font-bold text-text">
                      Feed Studio RAG Index
                    </h2>
                  </div>

                  <Input
                    label="Title"
                    name="docTitle"
                    required
                    requiredIndicator
                    placeholder="e.g. Typical Project Turnaround Timeline"
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Select
                      label="Category"
                      name="docCategory"
                      options={CATEGORY_OPTIONS}
                      value={docCategory}
                      onChange={(e) => setDocCategory(e.target.value as KnowledgeCategory)}
                    />
                    <Input
                      label="Target Route URL"
                      name="docUrl"
                      required
                      placeholder="/services"
                      value={docUrl}
                      onChange={(e) => setDocUrl(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Section Label"
                      name="docSection"
                      required
                      placeholder="STUDIO FAQ"
                      value={docSection}
                      onChange={(e) => setDocSection(e.target.value)}
                    />
                    <Input
                      label="Keywords (comma separated)"
                      name="docKeywords"
                      placeholder="timeline, delivery, weeks"
                      value={docKeywords}
                      onChange={(e) => setDocKeywords(e.target.value)}
                    />
                  </div>

                  <Textarea
                    label="Verified Answer / Knowledge Content"
                    name="docContent"
                    required
                    requiredIndicator
                    rows={5}
                    placeholder="Write factual details the Studio Assistant can cite..."
                    value={docContent}
                    onChange={(e) => setDocContent(e.target.value)}
                  />

                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    disabled={savingDoc || !dbConnected}
                    className="w-full"
                  >
                    {savingDoc ? 'Saving to Supabase...' : 'Save to RAG Knowledge Base'}
                  </Button>
                </form>

                {/* Right: Indexed Chunks List */}
                <div className="lg:col-span-7 space-y-4">
                  <Input
                    label="Filter Indexed Chunks"
                    name="searchDocs"
                    placeholder="Search title, category, route, or content..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />

                  <div className="space-y-3 max-h-[720px] overflow-y-auto pr-1">
                    {filteredDocs.map((doc) => (
                      <article
                        key={doc.id}
                        className="p-4 bg-[#141418] border border-line hover:border-accent/40 transition-colors space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant={doc.isCustom ? 'accent' : 'default'}>
                              {doc.isCustom ? 'CUSTOM' : 'BUILT-IN'}
                            </Badge>
                            <Badge variant="mono">{doc.category}</Badge>
                            <Link
                              to={doc.url}
                              className="inline-flex items-center gap-1 font-mono text-[10px] text-accent hover:underline"
                            >
                              <span>{doc.url}</span>
                              <IconArrowUpRight size={10} />
                            </Link>
                          </div>

                          {dbConnected && (
                            <button
                              type="button"
                              onClick={() => void handleDeleteDoc(doc.id)}
                              className="font-mono text-[10px] uppercase tracking-wider text-rose-300/80 hover:text-rose-300"
                            >
                              Delete
                            </button>
                          )}
                        </div>

                        <h3 className="font-editorial text-lg font-bold text-text">
                          {doc.title}
                        </h3>
                        <p className="text-xs text-muted leading-relaxed font-body">
                          {doc.content}
                        </p>
                      </article>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {chatMessages.length === 0 ? (
                  <div className="p-12 text-center border border-line bg-[#141418] text-sm text-muted">
                    No chat messages recorded in Supabase yet. Ask the Studio Assistant a question
                    and click Refresh.
                  </div>
                ) : (
                  chatMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className="p-4 bg-[#141418] border border-line space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={msg.role === 'user' ? 'outline' : 'accent'}>
                            {msg.role.toUpperCase()}
                          </Badge>
                          <span className="text-muted">SESSION: {msg.sessionId}</span>
                          {msg.mode && <Badge variant="mono">{msg.mode}</Badge>}
                          {msg.model && <span className="text-accent">{msg.model}</span>}
                        </div>
                        <span className="text-muted">
                          {new Date(msg.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-xs text-text/90 whitespace-pre-line leading-relaxed font-body">
                        {msg.content}
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </section>
    </PageLayout>
  );
};
