"use strict";

// Cocktail shaker sort: bubble passes alternating forward and backward.
module.exports = function cocktailShakerSort(a) {
  let lo = 0;
  let hi = a.length - 1;
  while (lo < hi) {
    let swapped = false;
    for (let j = lo; j < hi; j++) {
      if (a[j] > a[j + 1]) {
        const t = a[j];
        a[j] = a[j + 1];
        a[j + 1] = t;
        swapped = true;
      }
    }
    hi--;
    if (!swapped) break;
    swapped = false;
    for (let j = hi - 1; j >= lo; j--) {
      if (a[j] > a[j + 1]) {
        const t = a[j];
        a[j] = a[j + 1];
        a[j + 1] = t;
        swapped = true;
      }
    }
    lo++;
    if (!swapped) break;
  }
};
