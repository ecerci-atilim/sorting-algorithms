"use strict";

// Pigeonhole sort: one list per possible value, emptied back in key order.
module.exports = function pigeonholeSort(a) {
  const n = a.length;
  if (n < 2) return;
  let lo = a[0];
  let hi = a[0];
  for (let i = 1; i < n; i++) {
    if (a[i] < lo) lo = a[i];
    if (a[i] > hi) hi = a[i];
  }
  const holes = Array.from({ length: hi - lo + 1 }, () => []);
  for (let i = 0; i < n; i++) holes[a[i] - lo].push(a[i]);
  let k = 0;
  for (const hole of holes) {
    for (const x of hole) a[k++] = x;
  }
};
