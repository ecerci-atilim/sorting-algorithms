"use strict";

// Shell sort with Knuth's gap sequence 1, 4, 13, 40, ...
module.exports = function shellSort(a) {
  const n = a.length;
  let h = 1;
  while (h < Math.floor(n / 3)) h = 3 * h + 1;
  for (; h >= 1; h = Math.floor(h / 3)) {
    for (let i = h; i < n; i++) {
      const key = a[i];
      let j = i;
      while (j >= h && a[j - h] > key) {
        a[j] = a[j - h];
        j -= h;
      }
      a[j] = key;
    }
  }
};
