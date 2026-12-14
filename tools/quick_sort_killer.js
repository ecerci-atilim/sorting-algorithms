// Builds the `quick-sort-killer` test case: an input on which intro-sort's
// quick sort phase runs out of depth, so its heap sort fallback runs.
//
//   node tools/quick_sort_killer.js [n]      (default 200)
//   stdout: the input as a JSON array (a permutation of 0..n-1)
//   stderr: how many elements the heap sort fallback sorted on it
//
// McIlroy's adversary ("A Killer Adversary for Quicksort", Software: Practice
// and Experience 29(4), 1999): the reference intro sort runs on item ids with a
// comparison that fixes an item's value only when needed, always so that the
// pivot candidate gets the smallest value still free, which makes every split
// lopsided. Items never fixed are never compared with each other, so any larger
// values keep the run identical.
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const SOURCE = fs.readFileSync(path.join(__dirname, "..", "site", "js", "algorithms.js"), "utf8");

function load(source) {
  const sandbox = { module: { exports: {} }, globalThis: {} };
  vm.runInNewContext(source, sandbox);
  return { api: sandbox.module.exports, sandbox };
}

function build(n) {
  const { api } = load(SOURCE);
  const FREE = Infinity;
  const val = new Array(n).fill(FREE);
  let next = 0;
  let candidate = -1;
  const items = {
    a: Array.from({ length: n }, (_, i) => i),
    n,
    get(i) { return this.a[i]; },
    set(i, v) { this.a[i] = v; },
    swap(i, j) { const t = this.a[i]; this.a[i] = this.a[j]; this.a[j] = t; },
    cmp(x, y) {
      if (val[x] === FREE && val[y] === FREE) {
        if (x === candidate) val[x] = next++;
        else val[y] = next++;
      }
      if (val[x] === FREE) candidate = x;
      else if (val[y] === FREE) candidate = y;
      return val[x] < val[y] ? -1 : val[x] > val[y] ? 1 : 0;
    },
  };
  api.ALGORITHMS["intro-sort"](items);
  for (let i = 0; i < n; i++) if (val[i] === FREE) val[i] = next++;
  return val;
}

// Runs the real reference on the values with a counter in the fallback branch.
function heapFallbackSizes(values) {
  const marker = "heapSort(lo, hi);\n            return;";
  if (!SOURCE.includes(marker)) throw new Error("intro-sort's fallback branch changed; update this tool");
  const { api, sandbox } = load(SOURCE.replace(marker,
    "(globalThis.fallbacks = globalThis.fallbacks || []).push(hi - lo + 1);\n            " + marker));
  const out = api.trace("intro-sort", values).output;
  if (!out.every((v, i) => i === 0 || out[i - 1] <= v)) throw new Error("reference did not sort the input");
  return sandbox.globalThis.fallbacks || [];
}

const n = Number(process.argv[2] || 200);
const values = build(n);
const sizes = heapFallbackSizes(values);
process.stderr.write(`n = ${n}: heap sort fallback on ${sizes.length ? sizes.join(", ") : "no"} elements\n`);
process.stdout.write(JSON.stringify(values) + "\n");
