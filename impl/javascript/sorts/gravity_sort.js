"use strict";

// Gravity (bead) sort: drop the beads rod by rod, top rod first, toward the end.
module.exports = function gravitySort(a) {
  const n = a.length;
  if (n < 2) return;
  let lo = a[0];
  let hi = a[0];
  for (let i = 1; i < n; i++) {
    if (a[i] < lo) lo = a[i];
    if (a[i] > hi) hi = a[i];
  }
  const keys = new Array(n);
  const cnt = new Array(hi - lo + 1).fill(0); // cnt[v] = number of keys equal to v
  for (let i = 0; i < n; i++) {
    keys[i] = a[i] - lo;
    cnt[keys[i]]++;
  }
  // a[i] stays lo + the number of beads in row i.
  let c = 0; // beads on rod t = keys > t
  for (let t = hi - lo - 1; t >= 0; t--) {
    c += cnt[t + 1];
    const first = n - c;
    for (let i = 0; i < n; i++) {
      const loses = keys[i] > t;
      const gains = i >= first;
      if (loses !== gains) a[i] += gains ? 1 : -1;
    }
  }
};
