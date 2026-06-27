/**
 * processBfhl.js
 *
 * Pure logic for the Chitkara Full Stack Engineering Challenge.
 *
 * Input:  { data: string[] }  e.g. ["A->B", "A->C", "B->D"]
 * Output: {
 *   hierarchies: [...],
 *   invalid_entries: [...],
 *   duplicate_edges: [...],
 *   summary: { total_trees, total_cycles, largest_tree_root }
 * }
 *
 * Processing rules implemented here (see README for the full spec):
 *  1. Validation: trim, then must match ^[A-Z]->[A-Z]$ and not be a self-loop (A->A).
 *  2. Duplicate edges: identical Parent->Child pair seen again -> recorded once in
 *     duplicate_edges (no matter how many times it repeats), first occurrence is used
 *     for tree construction.
 *  3. Diamond / multi-parent case: if a child already has an assigned parent, any
 *     further "different" parent edge for that same child is silently discarded
 *     (not pushed to duplicate_edges, since it is a structurally different edge).
 *  4. Components are grouped using the raw (pre-diamond-resolution) unique edges so
 *     that cycle detection sees the true graph shape.
 *  5. Cycle detection is run per weakly-connected component using a directed
 *     white/gray/black DFS. A cyclic component contributes exactly one hierarchy
 *     entry: { root: <lexicographically smallest node>, tree: {}, has_cycle: true }.
 *  6. Non-cyclic components are turned into one or more trees (normally exactly one,
 *     but a "forest" diamond edge case can yield more than one root within a single
 *     component) using the diamond-resolved parent map.
 *  7. Hierarchies are emitted in the order their defining component/root was first
 *     introduced by the input array, mirroring the spec's worked example.
 */

const EDGE_PATTERN = /^[A-Z]->[A-Z]$/;

/**
 * Validate and classify every raw input entry.
 * Returns: { validEdges: [{parent, child, raw}], invalid_entries: string[] }
 */
function validateEntries(data) {
  const invalid_entries = [];
  const validEdges = [];

  for (const rawEntry of data) {
    // Non-string entries are treated the same way the spec treats malformed text:
    // they can never match the pattern, so they go straight to invalid_entries.
    const original = typeof rawEntry === 'string' ? rawEntry : String(rawEntry);
    const trimmed = original.trim();

    if (trimmed === '' || !EDGE_PATTERN.test(trimmed)) {
      invalid_entries.push(original);
      continue;
    }

    const [parent, child] = trimmed.split('->');

    if (parent === child) {
      // Self-loop, e.g. "A->A" - explicitly invalid per spec.
      invalid_entries.push(original);
      continue;
    }

    validEdges.push({ parent, child, raw: trimmed });
  }

  return { validEdges, invalid_entries };
}

/**
 * Deduplicate edges: first occurrence of a literal Parent->Child pair is kept for
 * graph construction; every later repeat of that exact pair is recorded once in
 * duplicate_edges.
 */
function dedupeEdges(validEdges) {
  const seen = new Set();
  const duplicateSet = new Set();
  const duplicate_edges = [];
  const uniqueEdges = []; // first-occurrence edges only, original order preserved

  for (const edge of validEdges) {
    const key = edge.raw; // "X->Y"
    if (!seen.has(key)) {
      seen.add(key);
      uniqueEdges.push(edge);
    } else if (!duplicateSet.has(key)) {
      duplicateSet.add(key);
      duplicate_edges.push(key);
    }
    // 3rd, 4th, ... repeats: already in duplicateSet, nothing more to do.
  }

  return { uniqueEdges, duplicate_edges };
}

/**
 * Union-Find (Disjoint Set Union) to group nodes into weakly-connected components
 * using the raw (pre-diamond-resolution) unique edges.
 */
class DSU {
  constructor() {
    this.parent = new Map();
  }
  find(x) {
    if (!this.parent.has(x)) this.parent.set(x, x);
    let root = x;
    while (this.parent.get(root) !== root) root = this.parent.get(root);
    this.parent.set(x, root); // path compression (single-pass, good enough here)
    return root;
  }
  union(a, b) {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra !== rb) this.parent.set(ra, rb);
  }
}

/**
 * Build components, raw adjacency (for cycle detection) and first-appearance order.
 */
function buildComponents(uniqueEdges) {
  const dsu = new DSU();
  const rawAdjacency = new Map(); // node -> Set(children) [multi-parent preserved]
  const firstSeenOrder = []; // node order as first introduced by an edge
  const seenNodes = new Set();

  const touch = (node) => {
    if (!seenNodes.has(node)) {
      seenNodes.add(node);
      firstSeenOrder.push(node);
    }
  };

  for (const { parent, child } of uniqueEdges) {
    touch(parent);
    touch(child);
    dsu.union(parent, child);

    if (!rawAdjacency.has(parent)) rawAdjacency.set(parent, new Set());
    rawAdjacency.get(parent).add(child);
  }

  // Group nodes by their DSU root.
  const componentsByRoot = new Map(); // dsuRoot -> [nodes...] in first-seen order
  for (const node of firstSeenOrder) {
    const compRoot = dsu.find(node);
    if (!componentsByRoot.has(compRoot)) componentsByRoot.set(compRoot, []);
    componentsByRoot.get(compRoot).push(node);
  }

  // Determine the order in which components were first introduced by the input.
  const componentOrder = [];
  const seenComponentRoots = new Set();
  for (const node of firstSeenOrder) {
    const compRoot = dsu.find(node);
    if (!seenComponentRoots.has(compRoot)) {
      seenComponentRoots.add(compRoot);
      componentOrder.push(compRoot);
    }
  }

  return { componentsByRoot, componentOrder, rawAdjacency };
}

/**
 * Directed cycle detection within one component using iterative white/gray/black DFS.
 * rawAdjacency may have multiple parents pointing at the same child (multigraph) -
 * that's fine, a cycle is a cycle regardless of how many parents a node has.
 */
function componentHasCycle(nodes, rawAdjacency) {
  const WHITE = 0, GRAY = 1, BLACK = 2;
  const color = new Map(nodes.map((n) => [n, WHITE]));

  const dfs = (start) => {
    // Iterative DFS using an explicit stack to avoid recursion-depth issues.
    const stack = [{ node: start, iter: (rawAdjacency.get(start) || new Set())[Symbol.iterator]() }];
    color.set(start, GRAY);

    while (stack.length > 0) {
      const frame = stack[stack.length - 1];
      const next = frame.iter.next();

      if (next.done) {
        color.set(frame.node, BLACK);
        stack.pop();
        continue;
      }

      const child = next.value;
      const childColor = color.get(child);

      if (childColor === GRAY) {
        return true; // back-edge -> cycle
      }
      if (childColor === undefined || childColor === WHITE) {
        color.set(child, GRAY);
        stack.push({ node: child, iter: (rawAdjacency.get(child) || new Set())[Symbol.iterator]() });
      }
      // BLACK children are already fully explored; safe to skip.
    }
    return false;
  };

  for (const node of nodes) {
    if (color.get(node) === WHITE) {
      if (dfs(node)) return true;
    }
  }
  return false;
}

/**
 * Build the diamond-resolved parent/children maps for a (non-cyclic) component,
 * using only the edges whose both endpoints lie in this component.
 */
function resolveTreeEdges(componentNodeSet, uniqueEdges) {
  const parentOf = new Map(); // child -> parent (first-assigned wins)
  const childrenOf = new Map(); // parent -> [children] in first-assigned order

  for (const { parent, child } of uniqueEdges) {
    if (!componentNodeSet.has(parent) || !componentNodeSet.has(child)) continue;
    if (parentOf.has(child)) continue; // diamond case: first parent already won, discard
    parentOf.set(child, parent);
    if (!childrenOf.has(parent)) childrenOf.set(parent, []);
    childrenOf.get(parent).push(child);
  }

  return { parentOf, childrenOf };
}

/**
 * Recursively build the nested tree object and compute its depth (node count on the
 * longest root-to-leaf path) for a given root, using the diamond-resolved children map.
 */
function buildTree(root, childrenOf) {
  function build(node) {
    const children = childrenOf.get(node) || [];
    const subtree = {};
    let maxChildDepth = 0;

    for (const child of children) {
      const { node: childTree, depth: childDepth } = build(child);
      subtree[child] = childTree;
      if (childDepth > maxChildDepth) maxChildDepth = childDepth;
    }

    return { node: subtree, depth: 1 + maxChildDepth };
  }

  const { node: tree, depth } = build(root);
  return { tree: { [root]: tree }, depth };
}

/**
 * Main entry point.
 */
function processBfhl(data) {
  if (!Array.isArray(data)) {
    throw new Error('"data" must be an array of strings');
  }

  const { validEdges, invalid_entries } = validateEntries(data);
  const { uniqueEdges, duplicate_edges } = dedupeEdges(validEdges);
  const { componentsByRoot, componentOrder, rawAdjacency } = buildComponents(uniqueEdges);

  const hierarchies = [];
  let total_trees = 0;
  let total_cycles = 0;
  let bestDepth = -1;
  let bestRoot = null;

  const considerForLargest = (root, depth) => {
    if (
      depth > bestDepth ||
      (depth === bestDepth && bestRoot !== null && root < bestRoot)
    ) {
      bestDepth = depth;
      bestRoot = root;
    }
  };

  for (const compRoot of componentOrder) {
    const nodes = componentsByRoot.get(compRoot);
    const nodeSet = new Set(nodes);

    if (componentHasCycle(nodes, rawAdjacency)) {
      total_cycles += 1;
      const lexRoot = [...nodes].sort()[0];
      hierarchies.push({ root: lexRoot, tree: {}, has_cycle: true });
      continue;
    }

    // Non-cyclic component: resolve diamonds, then find every root (node with no
    // assigned parent) within this component. Normally there is exactly one, but a
    // diamond edge that gets fully discarded can leave an isolated extra root.
    const { parentOf, childrenOf } = resolveTreeEdges(nodeSet, uniqueEdges);

    const rootsInComponent = nodes.filter((n) => !parentOf.has(n));
    // Preserve the original first-seen order among roots (already true since `nodes`
    // is in first-seen order).
    for (const root of rootsInComponent) {
      const { tree, depth } = buildTree(root, childrenOf);
      hierarchies.push({ root, tree, depth });
      total_trees += 1;
      considerForLargest(root, depth);
    }
  }

  const summary = {
    total_trees,
    total_cycles,
    largest_tree_root: bestRoot, // null only if there are zero non-cyclic trees
  };

  return { hierarchies, invalid_entries, duplicate_edges, summary };
}

module.exports = {
  processBfhl,
  // exported for unit testing
  _internal: {
    validateEntries,
    dedupeEdges,
    buildComponents,
    componentHasCycle,
    resolveTreeEdges,
    buildTree,
  },
};
