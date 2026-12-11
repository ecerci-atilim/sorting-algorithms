"use strict";

// LSD radix sort, base 10, on keys x - min (so negatives work).
module.exports = function radixSortLsd(a) {
  const n = a.length;
  if (n < 2) return;
  let lo = a[0];
  let hi = a[0];
  for (let i = 1; i < n; i++) {
    if (a[i] < lo) lo = a[i];
    if (a[i] > hi) hi = a[i];
  }
  const span = hi - lo;
  const out = new Array(n);
  const count = new Array(10);
  for (let exp = 1; Math.floor(span / exp) > 0; exp *= 10) {
    count.fill(0);
    for (let i = 0; i < n; i++) count[Math.floor((a[i] - lo) / exp) % 10]++;
    for (let d = 1; d < 10; d++) count[d] += count[d - 1];
    for (let i = n - 1; i >= 0; i--) {
      out[--count[Math.floor((a[i] - lo) / exp) % 10]] = a[i];
    }
    for (let i = 0; i < n; i++) a[i] = out[i];
  }
};
