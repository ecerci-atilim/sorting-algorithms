"use strict";

// Top-down merge sort with one auxiliary buffer allocated once.
module.exports = function mergeSort(a) {
  const buf = new Array(a.length);

  function sort(lo, hi) { // sorts a[lo..hi)
    if (hi - lo < 2) return;
    const mid = lo + ((hi - lo) >> 1);
    sort(lo, mid);
    sort(mid, hi);
    for (let k = lo; k < hi; k++) buf[k] = a[k];
    let i = lo;
    let j = mid;
    for (let k = lo; k < hi; k++) {
      if (j >= hi || (i < mid && buf[i] <= buf[j])) a[k] = buf[i++];
      else a[k] = buf[j++];
    }
  }

  sort(0, a.length);
};
