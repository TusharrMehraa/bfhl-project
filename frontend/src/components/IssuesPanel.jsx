import { AlertTriangle, Copy } from 'lucide-react';

function IssueList({ title, icon: Icon, items, emptyLabel, tone }) {
  return (
    <div className="rounded-lg border border-ink-600 bg-ink-800/40 p-4">
      <div className="flex items-center gap-2 mb-3">
        <Icon size={14} className={tone} />
        <p className="text-[11px] uppercase tracking-wider text-zinc-500 font-display">
          {title}
          <span className="ml-1.5 text-zinc-400">({items.length})</span>
        </p>
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-zinc-600 font-body">{emptyLabel}</p>
      ) : (
        <ul className="flex flex-wrap gap-1.5">
          {items.map((item, idx) => (
            <li
              key={`${item}-${idx}`}
              className="rounded border border-ink-600 bg-ink-700/60 px-2 py-0.5 font-display text-xs text-zinc-300"
            >
              {item === '' ? <span className="italic text-zinc-500">empty string</span> : item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function IssuesPanel({ invalidEntries, duplicateEdges }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <IssueList
        title="Invalid Entries"
        icon={AlertTriangle}
        items={invalidEntries}
        emptyLabel="No invalid entries found."
        tone="text-amber-400"
      />
      <IssueList
        title="Duplicate Edges"
        icon={Copy}
        items={duplicateEdges}
        emptyLabel="No duplicate edges found."
        tone="text-signal"
      />
    </div>
  );
}
