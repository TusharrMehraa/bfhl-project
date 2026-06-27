import { useState } from 'react';
import { Workflow, Send, Loader2, AlertCircle, TerminalSquare } from 'lucide-react';
import IdentityCards from './components/IdentityCards.jsx';
import MetricsGrid from './components/MetricsGrid.jsx';
import TreeView from './components/TreeView.jsx';
import IssuesPanel from './components/IssuesPanel.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/bfhl';

const SAMPLE_INPUT = JSON.stringify(
  [
    'A->B', 'A->C', 'B->D', 'C->E', 'E->F',
    'X->Y', 'Y->Z', 'Z->X',
    'P->Q', 'Q->R',
    'G->H', 'G->H', 'G->I',
    'hello', '1->2', 'A->',
  ],
  null,
  2
);

export default function App() {
  const [input, setInput] = useState(SAMPLE_INPUT);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setError(null);

    let parsed;
    try {
      parsed = JSON.parse(input);
    } catch (e) {
      setError('That\u2019s not valid JSON. Check for missing commas, quotes, or brackets.');
      return;
    }

    if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === 'string')) {
      setError('Input must be a JSON array of strings, e.g. ["A->B", "A->C"].');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: parsed }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Request failed with status ${res.status}`);
      }

      const data = await res.json();
      setResult(data);
    } catch (e) {
      setError(
        e.message === 'Failed to fetch'
          ? `Couldn't reach the API at ${API_URL}. Is the backend running?`
          : e.message
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-ink-700 bg-ink-950/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center gap-3">
          <div className="rounded-md bg-signal/10 p-2 text-signal shadow-glow">
            <Workflow size={20} strokeWidth={2.25} />
          </div>
          <div>
            <h1 className="font-display font-bold text-zinc-100 text-base leading-tight">
              BFHL <span className="text-signal">//</span> Hierarchy Resolver
            </h1>
            <p className="text-xs text-zinc-500 font-body">
              Chitkara Full Stack Engineering Challenge
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto w-full px-6 py-8 flex-1 flex flex-col gap-8">
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input panel */}
          <div className="rounded-xl border border-ink-600 bg-ink-900/60 p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-zinc-400">
              <TerminalSquare size={15} />
              <p className="text-[11px] uppercase tracking-wider font-display">
                Input &mdash; JSON array of node strings
              </p>
            </div>

            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={12}
              spellCheck={false}
              className="w-full rounded-lg border border-ink-600 bg-ink-950 text-zinc-200 font-display text-sm p-4 resize-none focus:border-signal/50 transition-colors"
              placeholder='["A->B", "A->C", "B->D"]'
            />

            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/[0.07] px-3 py-2 fade-up">
                <AlertCircle size={15} className="text-red-400 mt-0.5 shrink-0" />
                <p className="text-xs text-red-300">{error}</p>
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="self-start inline-flex items-center gap-2 rounded-lg bg-signal text-ink-950 font-display font-semibold text-sm px-4 py-2.5 hover:bg-signal/90 active:scale-[0.98] transition disabled:opacity-60 disabled:cursor-not-allowed shadow-glow"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              {loading ? 'Processing\u2026' : 'Process Data'}
            </button>
          </div>

          {/* Identity + metrics */}
          <div className="flex flex-col gap-4">
            <IdentityCards
              data={
                result || {
                  user_id: 'tusharmehra_29032005',
                  email_id: 'tushar4820.be23@chitkara.edu.in',
                  college_roll_number: '2310994820',
                }
              }
            />
            {result ? (
              <MetricsGrid summary={result.summary} />
            ) : (
              <div className="rounded-lg border border-dashed border-ink-600 bg-ink-800/20 p-6 text-center flex-1 flex items-center justify-center">
                <p className="text-xs text-zinc-600 font-body">
                  Metrics will appear here once you process some data.
                </p>
              </div>
            )}
          </div>
        </section>

        {result && (
          <section className="flex flex-col gap-4 fade-up">
            <div className="flex items-center gap-2">
              <h2 className="text-[11px] uppercase tracking-wider text-zinc-500 font-display">
                Hierarchies
              </h2>
              <span className="text-[11px] text-zinc-600 font-display">
                ({result.hierarchies.length})
              </span>
            </div>

            {result.hierarchies.length === 0 ? (
              <p className="text-xs text-zinc-600 font-body">
                No valid hierarchies were found in the input.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.hierarchies.map((h, idx) => (
                  <TreeView key={`${h.root}-${idx}`} hierarchy={h} />
                ))}
              </div>
            )}

            <h2 className="text-[11px] uppercase tracking-wider text-zinc-500 font-display mt-2">
              Issue Logs
            </h2>
            <IssuesPanel
              invalidEntries={result.invalid_entries}
              duplicateEdges={result.duplicate_edges}
            />
          </section>
        )}
      </main>

      <footer className="border-t border-ink-700 py-4">
        <p className="text-center text-[11px] text-zinc-600 font-body">
          Built for the Chitkara Full Stack Engineering Challenge &middot; POST&nbsp;/bfhl
        </p>
      </footer>
    </div>
  );
}
