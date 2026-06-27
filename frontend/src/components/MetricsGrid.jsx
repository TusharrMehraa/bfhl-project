import { GitBranch, RefreshCw, Crown } from 'lucide-react';

export default function MetricsGrid({ summary }) {
  if (!summary) return null;

  const metrics = [
    {
      label: 'Total Trees',
      value: summary.total_trees,
      icon: GitBranch,
      accent: 'text-signal',
    },
    {
      label: 'Total Cycles',
      value: summary.total_cycles,
      icon: RefreshCw,
      accent: summary.total_cycles > 0 ? 'text-red-400' : 'text-zinc-400',
    },
    {
      label: 'Largest Tree Root',
      value: summary.largest_tree_root ?? '—',
      icon: Crown,
      accent: 'text-amber-300',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {metrics.map(({ label, value, icon: Icon, accent }) => (
        <div
          key={label}
          className="rounded-lg border border-ink-600 bg-ink-800/60 p-4 flex items-center justify-between"
        >
          <div>
            <p className="text-[11px] uppercase tracking-wider text-zinc-500 font-display">
              {label}
            </p>
            <p className={`text-2xl font-display font-bold ${accent} mt-1`}>{value}</p>
          </div>
          <Icon className={accent} size={26} strokeWidth={1.75} />
        </div>
      ))}
    </div>
  );
}
