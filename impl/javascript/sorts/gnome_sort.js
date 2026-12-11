"use strict";

// Gnome sort: step forward while the pair is in order, otherwise swap and step back.
module.exports = function gnomeSort(a) {
  const n = a.length;
  let i = 0;
  while (i < n) {
    if (i === 0 || a[i - 1] <= a[i]) {
      i++;
    } else {
      const t = a[i - 1];
      a[i - 1] = a[i];
      a[i] = t;
      i--;
    }
  }
};
