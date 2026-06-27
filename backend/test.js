const { processBfhl } = require('./processBfhl');

function deepEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

let passed = 0;
let failed = 0;

function check(name, actual, expected) {
  if (deepEqual(actual, expected)) {
    passed++;
    console.log(`PASS: ${name}`);
  } else {
    failed++;
    console.log(`FAIL: ${name}`);
    console.log('  expected:', JSON.stringify(expected));
    console.log('  actual  :', JSON.stringify(actual));
  }
}

// --- Spec worked example ---
const specInput = [
  'A->B', 'A->C', 'B->D', 'C->E', 'E->F',
  'X->Y', 'Y->Z', 'Z->X',
  'P->Q', 'Q->R',
  'G->H', 'G->H', 'G->I',
  'hello', '1->2', 'A->',
];

const result1 = processBfhl(specInput);

check('spec: invalid_entries', result1.invalid_entries, ['hello', '1->2', 'A->']);
check('spec: duplicate_edges', result1.duplicate_edges, ['G->H']);
check('spec: summary', result1.summary, { total_trees: 3, total_cycles: 1, largest_tree_root: 'A' });
check('spec: hierarchies count', result1.hierarchies.length, 4);
check('spec: tree A', result1.hierarchies[0], {
  root: 'A',
  tree: { A: { B: { D: {} }, C: { E: { F: {} } } } },
  depth: 4,
});
check('spec: cycle X', result1.hierarchies[1], { root: 'X', tree: {}, has_cycle: true });
check('spec: tree P', result1.hierarchies[2], { root: 'P', tree: { P: { Q: { R: {} } } }, depth: 3 });
check('spec: tree G', result1.hierarchies[3], { root: 'G', tree: { G: { H: {}, I: {} } }, depth: 2 });

// --- Whitespace trimming ---
const result2 = processBfhl([' A->B ', 'A->A', '', 'AB->C', 'A-B']);
check('whitespace trim valid', result2.invalid_entries, ['A->A', '', 'AB->C', 'A-B']);
check('whitespace trim tree', result2.hierarchies, [{ root: 'A', tree: { A: { B: {} } }, depth: 2 }]);

// --- Triple duplicate collapses to single duplicate entry ---
const result3 = processBfhl(['A->B', 'A->B', 'A->B']);
check('triple duplicate', result3.duplicate_edges, ['A->B']);
check('triple duplicate tree', result3.hierarchies, [{ root: 'A', tree: { A: { B: {} } }, depth: 2 }]);

// --- Diamond case: A->D and B->D, first parent wins, B becomes its own isolated root ---
const result4 = processBfhl(['A->D', 'B->D']);
check('diamond hierarchies count', result4.hierarchies.length, 2);
check('diamond A wins D, B isolated', result4.hierarchies, [
  { root: 'A', tree: { A: { D: {} } }, depth: 2 },
  { root: 'B', tree: { B: {} }, depth: 1 },
]);
check('diamond duplicate_edges empty', result4.duplicate_edges, []);

// --- Tie-break on largest_tree_root: equal depth -> lexicographically smaller root ---
const result5 = processBfhl(['B->C', 'A->D']);
check('tie-break depth equal -> A wins', result5.summary.largest_tree_root, 'A');

// --- Self-contained single-node cycle is impossible (A->A is invalid), but 2-node cycle works ---
const result6 = processBfhl(['A->B', 'B->A']);
check('2-node cycle', result6.hierarchies, [{ root: 'A', tree: {}, has_cycle: true }]);
check('2-node cycle summary', result6.summary, { total_trees: 0, total_cycles: 1, largest_tree_root: null });

// --- Empty input ---
const result7 = processBfhl([]);
check('empty input', result7, {
  hierarchies: [],
  invalid_entries: [],
  duplicate_edges: [],
  summary: { total_trees: 0, total_cycles: 0, largest_tree_root: null },
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
