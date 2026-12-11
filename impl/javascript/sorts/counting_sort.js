"use strict";

// Stable counting sort over the value range [min, max].
module.exports = function countingSort(a) {
  const n = a.length;
  if (n < 2) return;
  let lo = a[0];
  let hi = a[0];
  for (let i = 1; i < n; i++) {
    if (a[i] < lo) lo = a[i];
    if (a[i] > hi) hi = a[i];
  }
  const count = new Array(hi - lo + 1).fill(0);
  for (let i = 0; i < n; i++) count[a[i] - lo]++;
  for (let v = 1; v < count.length; v++) count[v] += count[v - 1]; // end position of value v
  const out = new Array(n);
  for (let i = n - 1; i >= 0; i--) out[--count[a[i] - lo]] = a[i];
  for (let i = 0; i < n; i++) a[i] = out[i];
};
