'use client';

import { useEffect, useRef, useState } from 'react';
import { Send, Trash2, ChevronDown, ChevronRight, Bot, User, AlertCircle } from 'lucide-react';
import { useResumeStore } from '@/lib/store';
import { AIMessage, DEFAULT_MODELS, LLM_PROVIDERS, LLMProvider } from '@/lib/types';
import { cn, generateId } from '@/lib/utils';

function buildResumeContext(resume: ReturnType<typeof useResumeStore.getState>['resume']): string {
  let ctx = `Name: ${resume.name}\nTitle: ${resume.title}\n`;
  if (resume.summary) ctx += `Summary: ${resume.summary}\n`;

  if (resume.workExperience.length > 0) {
    ctx += '\nWORK EXPERIENCE:\n';
    resume.workExperience.forEach((we) => {
      ctx += `- ${we.company} (${we.role}) | ${we.startDate} – ${we.endDate} | ${we.location}\n`;
      we.bullets.filter(Boolean).forEach((b) => (ctx += `  • ${b}\n`));
    });
  }
  if (resume.projects.length > 0) {
    ctx += '\nPROJECTS:\n';
    resume.projects.forEach((p) => {
      ctx += `- ${p.name} | ${p.startDate} – ${p.endDate}\n`;
      p.bullets.filter(Boolean).forEach((b) => (ctx += `  • ${b}\n`));
    });
  }
  if (resume.skills.length > 0) {
    ctx += '\nSKILLS:\n';
    resume.skills.filter((s) => s.value).forEach((s) => (ctx += `- ${s.label}: ${s.value}\n`));
  }
  return ctx;
}

export default function AIAssistant() {
  const {
    resume,
    jobDescription,
    llmConfig,
    messages,
    isAILoading,
    setJobDescription,
    setLLMConfig,
    addMessage,
    clearMessages,
    setIsAILoading,
  } = useResumeStore();

  const [input, setInput] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [jdOpen, setJdOpen] = useState(true);
  const [error, setError] = useState('');
  // null = not streaming; string = accumulated streaming content
  const [streamingContent, setStreamingContent] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent]);

  async function sendMessage() {
    const text = input.trim();
    if (!text || isAILoading) return;
    setError('');

    const userMsg: AIMessage = { id: generateId(), role: 'user', content: text, timestamp: Date.now() };
    addMessage(userMsg);
    setInput('');
    setIsAILoading(true);
    setStreamingContent(null);

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: llmConfig.provider,
          apiKey: llmConfig.apiKey,
          model: llmConfig.model,
          baseUrl: llmConfig.baseUrl,
          messages: [...messages, userMsg].map((m) => ({ role: m.role, content: m.content })),
          resumeContext: buildResumeContext(resume),
          jobDescription,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({ error: 'Request failed' }));
        setError((data as { error?: string }).error || 'Request failed');
        return;
      }

      const contentType = res.headers.get('content-type') ?? '';
      if (contentType.includes('text/plain') && res.body) {
        // ── Streaming path ──────────────────────────────────────────────────
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          accumulated += decoder.decode(value, { stream: true });
          if (accumulated.startsWith('__STREAM_ERROR__')) {
            setError(accumulated.slice(16));
            setStreamingContent(null);
            return;
          }
          setStreamingContent(accumulated);
        }

        if (accumulated && !accumulated.startsWith('__STREAM_ERROR__')) {
          addMessage({ id: generateId(), role: 'assistant', content: accumulated, timestamp: Date.now() });
        }
        setStreamingContent(null);
      } else {
        // ── JSON path (HuggingFace) ─────────────────────────────────────────
        const data = await res.json() as { content?: string; error?: string };
        if (data.error) {
          setError(data.error);
        } else {
          addMessage({ id: generateId(), role: 'assistant', content: data.content ?? '', timestamp: Date.now() });
        }
      }
    } catch {
      setError('Network error — could not reach the AI service.');
    } finally {
      setIsAILoading(false);
      setStreamingContent(null);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  function handleProviderChange(provider: LLMProvider) {
    setLLMConfig({ provider, model: DEFAULT_MODELS[provider] });
  }

  return (
    <div className="flex flex-col h-full">
      {/* ── Header ── */}
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Bot className="w-4 h-4 text-blue-500" />
          <span className="text-sm font-bold text-slate-800">AI Assistant</span>
        </div>
        {messages.length > 0 && (
          <button onClick={clearMessages} className="text-xs text-slate-400 hover:text-red-400 transition-colors">
            Clear
          </button>
        )}
      </div>

      {/* ── Scrollable body ── */}
      <div className="flex-1 overflow-y-auto">
        {/* Settings */}
        <div className="border-b border-slate-200">
          <button
            className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
            onClick={() => setSettingsOpen((o) => !o)}
          >
            Model Settings
            {settingsOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>
          {settingsOpen && (
            <div className="px-4 pb-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Provider</label>
                <select
                  value={llmConfig.provider}
                  onChange={(e) => handleProviderChange(e.target.value as LLMProvider)}
                  className="w-full text-sm border border-slate-200 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {LLM_PROVIDERS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              {llmConfig.provider !== 'ollama' && (
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">API Key</label>
                  <input
                    type="password"
                    value={llmConfig.apiKey}
                    onChange={(e) => setLLMConfig({ apiKey: e.target.value })}
                    placeholder="sk-..."
                    autoComplete="off"
                    className="w-full text-sm border border-slate-200 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-xs text-slate-400 mt-1">Keys are never stored or logged.</p>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Model</label>
                <input
                  type="text"
                  value={llmConfig.model}
                  onChange={(e) => setLLMConfig({ model: e.target.value })}
                  placeholder={DEFAULT_MODELS[llmConfig.provider]}
                  className="w-full text-sm border border-slate-200 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {llmConfig.provider === 'ollama' && (
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Ollama Base URL</label>
                  <input
                    type="url"
                    value={llmConfig.baseUrl ?? 'http://localhost:11434'}
                    onChange={(e) => setLLMConfig({ baseUrl: e.target.value })}
                    className="w-full text-sm border border-slate-200 rounded px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Job Description */}
        <div className="border-b border-slate-200">
          <button
            className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
            onClick={() => setJdOpen((o) => !o)}
          >
            Job Description
            {jdOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>
          {jdOpen && (
            <div className="px-4 pb-4">
              <textarea
                value={jobDescription}
                rows={5}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the target job description here so the AI can tailor suggestions to match it..."
                className="w-full text-xs border border-slate-200 rounded px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y leading-relaxed"
              />
            </div>
          )}
        </div>

        {/* Messages */}
        <div className="p-4 space-y-3">
          {messages.length === 0 && (
            <div className="text-center py-8">
              <Bot className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-400 leading-relaxed">
                Configure your LLM model above, paste a job description, then ask me to help improve your resume.
              </p>
              <div className="mt-3 space-y-1">
                {[
                  'How well does my resume match this job?',
                  'Rewrite my summary for this role',
                  'What keywords am I missing?',
                ].map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => setInput(prompt)}
                    className="block w-full text-left text-xs text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded px-2 py-1 transition-colors"
                  >
                    "{prompt}"
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}

          {isAILoading && (
            streamingContent !== null ? (
              // Show live streaming content once first chunk arrives
              <MessageBubble
                message={{ id: 'streaming', role: 'assistant', content: streamingContent || '…', timestamp: Date.now() }}
              />
            ) : (
              // Show bouncing dots while waiting for the first chunk
              <div className="flex items-start gap-2">
                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                  <Bot className="w-3.5 h-3.5 text-blue-500" />
                </div>
                <div className="bg-slate-100 rounded-xl px-3 py-2">
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"
                        style={{ animationDelay: `${i * 0.15}s` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )
          )}

          {error && (
            <div className="flex items-start gap-2 text-red-600 bg-red-50 rounded-lg p-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <p className="text-xs">{error}</p>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* ── Input ── */}
      <div className="border-t border-slate-200 p-3 shrink-0">
        <div className="flex gap-2 items-end">
          <textarea
            value={input}
            rows={2}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask AI to improve your resume… (Enter to send)"
            className="flex-1 text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none leading-relaxed"
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || isAILoading}
            className={cn(
              'shrink-0 w-9 h-9 rounded-lg flex items-center justify-center transition-colors',
              input.trim() && !isAILoading
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-slate-100 text-slate-300 cursor-not-allowed'
            )}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="mt-2 text-center text-[10px] text-slate-300">
          Powered by{' '}
          <a
            href="https://cognifixtechnologies.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-400 hover:text-blue-500"
          >
            Cognifix Technologies
          </a>
        </p>
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: AIMessage }) {
  const isUser = message.role === 'user';
  return (
    <div className={cn('flex items-start gap-2', isUser && 'flex-row-reverse')}>
      <div
        className={cn(
          'w-6 h-6 rounded-full flex items-center justify-center shrink-0',
          isUser ? 'bg-slate-700' : 'bg-blue-100'
        )}
      >
        {isUser ? (
          <User className="w-3.5 h-3.5 text-white" />
        ) : (
          <Bot className="w-3.5 h-3.5 text-blue-500" />
        )}
      </div>
      <div
        className={cn(
          'max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap',
          isUser ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-800'
        )}
      >
        {message.content}
      </div>
    </div>
  );
}
