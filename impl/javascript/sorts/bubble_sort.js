"use strict";

// Bubble sort with early exit; pass p scans a[0 .. n-1-p).
module.exports = function bubbleSort(a) {
  const n = a.length;
  for (let p = 0; p < n - 1; p++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - p; j++) {
      if (a[j] > a[j + 1]) {
        const t = a[j];
        a[j] = a[j + 1];
        a[j + 1] = t;
        swapped = true;
      }
    }
    if (!swapped) break;
  }
};
