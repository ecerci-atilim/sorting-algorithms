"use strict";

module.exports = function binaryInsertionSort(a) {
  for (let i = 1; i < a.length; i++) {
    const key = a[i];
    // First position in a[0..i) whose value is greater than key.
    let lo = 0;
    let hi = i;
    while (lo < hi) {
      const mid = lo + ((hi - lo) >> 1);
      if (key < a[mid]) hi = mid;
      else lo = mid + 1;
    }
    for (let j = i; j > lo; j--) a[j] = a[j - 1];
    a[lo] = key;
  }
};
