function NodeBranch({ label, node }) {
  const childKeys = Object.keys(node || {});
  const hasChildren = childKeys.length > 0;

  return (
    <li className="relative pl-5">
      <span className="absolute left-0 top-3 h-px w-4 bg-ink-500" />
      <div className="inline-flex items-center gap-2 rounded-md border border-ink-600 bg-ink-700/70 px-2.5 py-1 -translate-y-0">
        <span className="h-1.5 w-1.5 rounded-full bg-signal shrink-0" />
        <span className="font-display text-sm text-zinc-100">{label}</span>
      </div>

      {hasChildren && (
        <ul className="mt-2 ml-[5px] border-l border-dashed border-ink-500 space-y-2">
          {childKeys.map((key) => (
            <NodeBranch key={key} label={key} node={node[key]} />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function TreeView({ hierarchy }) {
  const { root, tree, depth, has_cycle } = hierarchy;

  if (has_cycle) {
    return (
      <div className="rounded-lg border border-red-500/30 bg-red-500/[0.06] p-4">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-red-400 cycle-pulse" />
          <p className="font-display text-sm text-red-300">
            Cycle detected · group root&nbsp;
            <span className="font-bold">{root}</span>
          </p>
        </div>
        <p className="text-xs text-zinc-500 mt-2">
          This component forms a closed loop, so no tree structure or depth applies.
        </p>
      </div>
    );
  }

  const rootChildren = tree?.[root] ?? {};

  return (
    <div className="rounded-lg border border-ink-600 bg-ink-800/40 p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-[11px] uppercase tracking-wider text-zinc-500 font-display">
          Root&nbsp;<span className="text-signal">{root}</span>
        </p>
        <p className="text-[11px] uppercase tracking-wider text-zinc-500 font-display">
          Depth {depth}
        </p>
      </div>
      <ul className="space-y-2">
        <NodeBranch label={root} node={rootChildren} />
      </ul>
    </div>
  );
}
