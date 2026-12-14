"use strict";

function swap(a, i, j) {
  const t = a[i];
  a[i] = a[j];
  a[j] = t;
}

// Sorts a[lo..hi] (inclusive) with Dijkstra's three-way partition.
// Recurses into the smaller outer part only.
function quickSort(a, lo, hi) {
  while (lo < hi) {
    const pivot = a[lo + ((hi - lo) >> 1)];
    let lt = lo;
    let i = lo;
    let gt = hi;
    while (i <= gt) {
      const x = a[i];
      if (x < pivot) {
        if (lt !== i) swap(a, lt, i);
        lt++;
        i++;
      } else if (x > pivot) {
        if (i !== gt) swap(a, i, gt);
        gt--;
      } else {
        i++;
      }
    }
    // a[lo..lt) < pivot, a[lt..gt] == pivot, a(gt..hi] > pivot
    if (lt - lo < hi - gt) {
      quickSort(a, lo, lt - 1);
      lo = gt + 1;
    } else {
      quickSort(a, gt + 1, hi);
      hi = lt - 1;
    }
  }
}

module.exports = function quickSort3Way(a) {
  quickSort(a, 0, a.length - 1);
};
