"use strict";

// Merges neighbouring runs of width 1, 2, 4, ... through one buffer.
module.exports = function mergeSortBottomUp(a) {
  const n = a.length;
  const buf = new Array(n).fill(0);
  for (let width = 1; width < n; width *= 2) {
    for (let lo = 0; lo + width < n; lo += 2 * width) {
      const mid = lo + width;
      const hi = Math.min(lo + 2 * width, n);
      for (let k = lo; k < hi; k++) buf[k] = a[k];
      let i = lo;
      let j = mid;
      for (let k = lo; k < hi; k++) {
        if (j >= hi) a[k] = buf[i++];
        else if (i >= mid) a[k] = buf[j++];
        else if (buf[i] <= buf[j]) a[k] = buf[i++];
        else a[k] = buf[j++];
      }
    }
  }
};
