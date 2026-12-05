import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  CheckCircle2,
  Clock,
  Copy,
  FileCode2,
  GitCompare,
  History,
  Search,
  ShieldAlert,
  Trash2,
  Workflow,
  Wrench,
} from 'lucide-react';
import {
  parseProtocolMessage,
  recalculateFixMessage,
  SAMPLE_MESSAGES,
  ValidationStatus,
} from './engine/protocolParser';
import { OrderLifecycleDiagram } from './components/OrderLifecycleDiagram';
import { DiffViewer } from './components/DiffViewer';

interface HistoryEntry {
  id: string;
  savedAt: string;
  protocol: string;
  msgType: string;
  msgTypeName: string;
  status: ValidationStatus;
  raw: string;
}

const HISTORY_STORAGE_KEY = 'fintech05_protocol_history_v1';

const STATUS_STYLE: Record<ValidationStatus, string> = {
  VALID: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  WARN: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  ERROR: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
};

function StatusIcon({ status }: { status: ValidationStatus }) {
  if (status === 'VALID') return <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />;
  if (status === 'WARN') return <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />;
  return <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />;
}

export function App() {
  const [rawInput, setRawInput] = useState<string>(SAMPLE_MESSAGES[0]!.raw);
  const [activeTab, setActiveTab] = useState<'inspector' | 'diff' | 'sequence'>('inspector');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sectionFilter, setSectionFilter] = useState<string>('ALL');
  const [copiedNote, setCopiedNote] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState<boolean>(false);
  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as HistoryEntry[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history.slice(0, 25)));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  const parsed = useMemo(() => parseProtocolMessage(rawInput), [rawInput]);

  const filteredFields = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return parsed.fields.filter((f) => {
      if (sectionFilter !== 'ALL' && f.section !== sectionFilter) return false;
      if (!q) return true;
      return (
        f.key.toLowerCase().includes(q) ||
        f.name.toLowerCase().includes(q) ||
        f.value.toLowerCase().includes(q) ||
        (f.decodedValue?.toLowerCase().includes(q) ?? false) ||
        f.description.toLowerCase().includes(q)
      );
    });
  }, [parsed.fields, searchQuery, sectionFilter]);

  const availableSections = useMemo(() => {
    const set = new Set(parsed.fields.map((f) => f.section));
    return ['ALL', ...Array.from(set)];
  }, [parsed.fields]);

  const handleSaveSnapshot = () => {
    const entry: HistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      savedAt: new Date().toISOString(),
      protocol: parsed.protocol,
      msgType: parsed.messageTypeCode,
      msgTypeName: parsed.messageTypeName,
      status: parsed.overallStatus,
      raw: rawInput,
    };
    setHistory((prev) => [entry, ...prev].slice(0, 25));
    setCopiedNote('Saved to history');
    setTimeout(() => setCopiedNote(null), 1800);
  };

  const handleRecalculateFix = () => {
    if (parsed.protocol !== 'FIX') return;
    setRawInput(recalculateFixMessage(rawInput, '|'));
    setCopiedNote('Recalculated 9= & 10=');
    setTimeout(() => setCopiedNote(null), 1800);
  };

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedNote(label);
      setTimeout(() => setCopiedNote(null), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f17] text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#0b0f17]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400">
              <FileCode2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight text-slate-100">
                FIX &amp; ISO 20022 Protocol Inspector
              </h1>
              <p className="text-xs text-slate-400">
                Zero-dependency FIX 4.2/4.4 framing validator &amp; ISO 20022 XML parser
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {copiedNote && (
              <span className="rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-300">
                {copiedNote}
              </span>
            )}
            <nav className="flex rounded-lg border border-slate-800 bg-[#0f1522] p-0.5">
              <button
                type="button"
                onClick={() => setActiveTab('inspector')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === 'inspector'
                    ? 'bg-sky-500/20 text-sky-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <FileCode2 className="h-3.5 w-3.5" />
                Inspector
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('diff')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === 'diff'
                    ? 'bg-sky-500/20 text-sky-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <GitCompare className="h-3.5 w-3.5" />
                Side-by-Side Diff
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('sequence')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === 'sequence'
                    ? 'bg-sky-500/20 text-sky-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Workflow className="h-3.5 w-3.5" />
                Lifecycle Sequence
              </button>
            </nav>

            <button
              type="button"
              onClick={() => setHistoryOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              <History className="h-3.5 w-3.5 text-sky-400" />
              History
              <span className="tabular-nums rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                {history.length}
              </span>
            </button>
          </div>
        </div>

        {/* Sample Stream Bar */}
        <div className="border-t border-slate-800/60 bg-[#0d121c]">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-2 px-5 py-2.5">
            <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Sample Streams:
            </span>
            {SAMPLE_MESSAGES.map((sample) => {
              const isSelected = rawInput.trim() === sample.raw.trim();
              return (
                <button
                  key={sample.id}
                  type="button"
                  title={sample.description}
                  onClick={() => {
                    setRawInput(sample.raw);
                    setSectionFilter('ALL');
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs transition-colors ${
                    isSelected
                      ? 'border-sky-500/60 bg-sky-500/15 text-sky-200'
                      : 'border-slate-800 bg-[#121927] text-slate-300 hover:border-slate-700 hover:bg-slate-800/70'
                  }`}
                >
                  <span className="font-mono text-[10px] font-semibold text-sky-400">
                    {sample.badge}
                  </span>
                  <span>{sample.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-[1440px] px-5 py-6">
        {historyOpen && (
          <div className="mb-6 rounded-xl border border-slate-800 bg-[#0f1522] p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-sky-400" />
                <h2 className="text-sm font-semibold text-slate-100">
                  LocalStorage Message History
                </h2>
              </div>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="inline-flex items-center gap-1 rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs text-rose-300 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3 w-3" />
                  Clear All
                </button>
              )}
            </div>
            {history.length === 0 ? (
              <p className="text-xs text-slate-400">
                No saved snapshots yet. Click &ldquo;Save Snapshot&rdquo; in the raw editor to
                persist payloads to <code className="font-mono text-slate-300">localStorage</code>.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#090d16] p-3"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setRawInput(item.raw);
                        setActiveTab('inspector');
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-sky-400">
                          {item.msgType}
                        </span>
                        <span className="truncate text-xs font-medium text-slate-200">
                          {item.msgTypeName}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500">
                        <span>{item.protocol}</span>
                        <span>•</span>
                        <span>{new Date(item.savedAt).toLocaleTimeString()}</span>
                      </div>
                    </button>
                    <span
                      className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                        STATUS_STYLE[item.status]
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'diff' && <DiffViewer currentRaw={rawInput} />}

        {activeTab === 'sequence' && (
          <OrderLifecycleDiagram
            protocol={parsed.protocol}
            activeMsgType={parsed.messageTypeCode}
          />
        )}

        {activeTab === 'inspector' && (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            {/* Left Column: Raw Editor & Validation Checks */}
            <div className="space-y-5 xl:col-span-5">
              <div className="rounded-xl border border-slate-800 bg-[#0f1522] p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-100">Raw Message Editor</h2>
                    <p className="text-xs text-slate-400">
                      Paste FIX (<code className="font-mono">|</code> or{' '}
                      <code className="font-mono">SOH</code>) or ISO 20022 XML
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {parsed.protocol === 'FIX' && (
                      <button
                        type="button"
                        onClick={handleRecalculateFix}
                        className="inline-flex items-center gap-1 rounded-md border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 text-xs font-medium text-sky-300 hover:bg-sky-500/25"
                      >
                        <Wrench className="h-3 w-3" />
                        Fix 9= &amp; 10=
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleSaveSnapshot}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800"
                    >
                      <BookmarkPlus className="h-3 w-3 text-sky-400" />
                      Save Snapshot
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(rawInput, 'Copied payload')}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800"
                    >
                      <Copy className="h-3 w-3" />
                      Copy
                    </button>
                  </div>
                </div>

                <textarea
                  value={rawInput}
                  onChange={(e) => setRawInput(e.target.value)}
                  rows={14}
                  spellCheck={false}
                  aria-label="Raw FIX or ISO 20022 payload"
                  className="w-full rounded-lg border border-slate-800 bg-[#080b12] p-3.5 font-mono text-xs leading-relaxed text-slate-200 focus:border-sky-500 focus:outline-none"
                />

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span className="tabular-nums">
                    {rawInput.length} chars • {parsed.summary.fieldCount} parsed fields
                  </span>
                  {parsed.delimiter && (
                    <span className="font-mono text-slate-300">
                      Delimiter: {parsed.delimiter}
                    </span>
                  )}
                </div>
              </div>

              {/* Protocol Integrity & Framing Checks */}
              <div className="rounded-xl border border-slate-800 bg-[#0f1522] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-slate-100">
                    Protocol Integrity Checks
                  </h2>
                  <span
                    className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                      STATUS_STYLE[parsed.overallStatus]
                    }`}
                  >
                    <StatusIcon status={parsed.overallStatus} />
                    {parsed.overallStatus}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {parsed.checks.map((chk) => (
                    <div
                      key={chk.id}
                      className="rounded-lg border border-slate-800/90 bg-[#090d16] p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <StatusIcon status={chk.status} />
                          <span className="text-xs font-medium text-slate-200">{chk.label}</span>
                        </div>
                        <span
                          className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                            STATUS_STYLE[chk.status]
                          }`}
                        >
                          {chk.status}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-400">{chk.detail}</p>
                      {(chk.expected || chk.actual) && (
                        <div className="mt-2 flex flex-wrap gap-3 font-mono text-[11px] text-slate-400">
                          {chk.expected && (
                            <span>
                              Expected: <strong className="text-slate-200">{chk.expected}</strong>
                            </span>
                          )}
                          {chk.actual && (
                            <span>
                              Actual: <strong className="text-slate-200">{chk.actual}</strong>
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Summary KPIs & Parsed Tag Dictionary Table */}
            <div className="space-y-5 xl:col-span-7">
              {/* Summary Strip */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-800 bg-[#0f1522] p-3.5">
                  <div className="text-[11px] uppercase tracking-wider text-slate-400">
                    Protocol
                  </div>
                  <div className="mt-1 font-mono text-sm font-semibold text-sky-300">
                    {parsed.protocol}
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-slate-500">
                    {parsed.version}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#0f1522] p-3.5">
                  <div className="text-[11px] uppercase tracking-wider text-slate-400">
                    Message Type
                  </div>
                  <div className="mt-1 font-mono text-sm font-semibold text-slate-100">
                    {parsed.messageTypeCode}
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-slate-400">
                    {parsed.messageTypeName}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#0f1522] p-3.5">
                  <div className="text-[11px] uppercase tracking-wider text-slate-400">
                    Routing
                  </div>
                  <div className="mt-1 truncate font-mono text-xs font-medium text-slate-200">
                    {parsed.summary.sender ?? '—'} → {parsed.summary.target ?? '—'}
                  </div>
                  <div className="mt-1 truncate font-mono text-[11px] text-slate-500">
                    ID: {parsed.summary.msgId ?? '—'}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#0f1522] p-3.5">
                  <div className="text-[11px] uppercase tracking-wider text-slate-400">
                    Diagnostics
                  </div>
                  <div className="mt-1 flex items-center gap-2 font-mono text-sm font-semibold tabular-nums">
                    <span className="text-rose-400">{parsed.summary.errorCount} Err</span>
                    <span className="text-slate-600">/</span>
                    <span className="text-amber-400">{parsed.summary.warnCount} Warn</span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    {parsed.summary.fieldCount} fields inspected
                  </div>
                </div>
              </div>

              {/* Parsed Dictionary Table */}
              <div className="rounded-xl border border-slate-800 bg-[#0f1522]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 p-4">
                  <h2 className="text-sm font-semibold text-slate-100">
                    Parsed Tag &amp; Element Dictionary
                  </h2>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-500" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Filter tag, name, value..."
                        className="w-48 rounded-lg border border-slate-700 bg-[#090d16] py-1.5 pl-8 pr-3 text-xs text-slate-200 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                      />
                    </div>
                    <select
                      aria-label="Filter by section"
                      value={sectionFilter}
                      onChange={(e) => setSectionFilter(e.target.value)}
                      className="rounded-lg border border-slate-700 bg-[#090d16] px-2.5 py-1.5 text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
                    >
                      {availableSections.map((sec) => (
                        <option key={sec} value={sec}>
                          {sec === 'ALL' ? 'All Sections' : sec}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="max-h-[620px] overflow-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="sticky top-0 z-10 bg-slate-900/95 backdrop-blur">
                      <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                        <th className="px-4 py-2.5 font-medium">Tag / XPath</th>
                        <th className="px-4 py-2.5 font-medium">Field</th>
                        <th className="px-4 py-2.5 font-medium">Value</th>
                        <th className="px-4 py-2.5 font-medium">Description</th>
                        <th className="px-4 py-2.5 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {filteredFields.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-10 text-center text-slate-400">
                            No matching fields found.
                          </td>
                        </tr>
                      ) : (
                        filteredFields.map((field) => (
                          <tr
                            key={`${field.index}-${field.key}`}
                            className="hover:bg-slate-900/50"
                          >
                            <td className="px-4 py-2.5 align-top font-mono text-sky-300">
                              <div className="max-w-[200px] break-all">{field.key}</div>
                              <span className="mt-0.5 inline-block text-[10px] font-sans text-slate-500">
                                {field.section}
                              </span>
                            </td>
                            <td className="px-4 py-2.5 align-top font-medium text-slate-200">
                              {field.name}
                            </td>
                            <td className="px-4 py-2.5 align-top font-mono text-slate-200">
                              <div className="max-w-[200px] break-all">{field.value}</div>
                              {field.decodedValue && (
                                <div className="mt-0.5 font-sans text-[11px] text-emerald-300">
                                  {field.decodedValue}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-2.5 align-top text-slate-400">
                              <div className="max-w-[240px]">{field.description}</div>
                              {field.message && (
                                <div className="mt-1 text-[11px] text-amber-300">
                                  {field.message}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-2.5 align-top">
                              <span
                                className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                                  STATUS_STYLE[field.status]
                                }`}
                              >
                                <StatusIcon status={field.status} />
                                {field.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
