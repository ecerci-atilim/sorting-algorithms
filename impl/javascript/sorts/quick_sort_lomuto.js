"use strict";

function swap(a, i, j) {
  const t = a[i];
  a[i] = a[j];
  a[j] = t;
}

// Lomuto partition of a[lo..hi] around the middle element, moved to a[hi]
// first. Returns the pivot's final index.
function partition(a, lo, hi) {
  swap(a, lo + ((hi - lo) >> 1), hi);
  const pivot = a[hi];
  let i = lo;
  for (let j = lo; j < hi; j++) {
    if (a[j] < pivot) {
      if (i !== j) swap(a, i, j);
      i++;
    }
  }
  if (i !== hi) swap(a, i, hi);
  return i;
}

// Sorts a[lo..hi] (inclusive). Recurses into the smaller part only.
function quickSort(a, lo, hi) {
  while (lo < hi) {
    const p = partition(a, lo, hi);
    if (p - lo < hi - p) {
      quickSort(a, lo, p - 1);
      lo = p + 1;
    } else {
      quickSort(a, p + 1, hi);
      hi = p - 1;
    }
  }
}

module.exports = function quickSortLomuto(a) {
  quickSort(a, 0, a.length - 1);
};
