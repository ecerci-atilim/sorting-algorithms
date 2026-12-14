"use strict";

// Rounds of an odd phase (pairs at 1, 3, ...) and an even phase (0, 2, ...),
// until a round makes no swap.
module.exports = function oddEvenSort(a) {
  const n = a.length;
  let swapped = true;
  while (swapped) {
    swapped = false;
    for (let start = 1; start >= 0; start--) {
      for (let i = start; i + 1 < n; i += 2) {
        if (a[i] > a[i + 1]) {
          const t = a[i];
          a[i] = a[i + 1];
          a[i + 1] = t;
          swapped = true;
        }
      }
    }
  }
};
