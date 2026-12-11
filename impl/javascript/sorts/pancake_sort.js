"use strict";

// Reverse a[0..k] (inclusive), the only way pancake sort changes the array.
function flip(a, k) {
  for (let i = 0, j = k; i < j; i++, j--) {
    const t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
}

// Pancake sort: flip the largest unsorted value to the top, then down into place.
module.exports = function pancakeSort(a) {
  for (let size = a.length; size > 1; size--) {
    let m = 0;
    for (let i = 1; i < size; i++) {
      if (a[i] > a[m]) m = i;
    }
    if (m !== size - 1) {
      if (m !== 0) flip(a, m);
      flip(a, size - 1);
    }
  }
};
