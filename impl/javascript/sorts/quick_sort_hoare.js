"use strict";

// Hoare partition of a[lo..hi] around the middle element's value.
function partition(a, lo, hi) {
  const pivot = a[lo + ((hi - lo) >> 1)];
  let i = lo - 1;
  let j = hi + 1;
  for (;;) {
    do i++; while (a[i] < pivot);
    do j--; while (a[j] > pivot);
    if (i >= j) return j;
    const t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
}

// Sorts a[lo..hi] (inclusive). Recurses into the smaller part only.
function quickSort(a, lo, hi) {
  while (lo < hi) {
    const p = partition(a, lo, hi);
    if (p - lo < hi - p) {
      quickSort(a, lo, p);
      lo = p + 1;
    } else {
      quickSort(a, p + 1, hi);
      hi = p;
    }
  }
}

module.exports = function quickSortHoare(a) {
  quickSort(a, 0, a.length - 1);
};
