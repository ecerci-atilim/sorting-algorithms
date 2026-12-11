"use strict";

// Selection sort: swap the first minimum of a[i..n) into position i.
module.exports = function selectionSort(a) {
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    let m = i;
    for (let j = i + 1; j < n; j++) {
      if (a[j] < a[m]) m = j;
    }
    if (m !== i) {
      const t = a[i];
      a[i] = a[m];
      a[m] = t;
    }
  }
};
