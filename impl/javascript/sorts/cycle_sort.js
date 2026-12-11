"use strict";

// Final position of item: start plus the number of smaller values after start.
function place(a, start, item) {
  let pos = start;
  for (let i = start + 1; i < a.length; i++) {
    if (a[i] < item) pos++;
  }
  return pos;
}

// Cycle sort: follow each permutation cycle, writing every value straight into place.
module.exports = function cycleSort(a) {
  for (let start = 0; start < a.length - 1; start++) {
    let item = a[start];
    let pos = place(a, start, item);
    if (pos === start) continue;
    while (item === a[pos]) pos++;
    let held = a[pos];
    a[pos] = item;
    item = held;
    while (pos !== start) {
      pos = place(a, start, item);
      while (item === a[pos]) pos++;
      held = a[pos];
      a[pos] = item;
      item = held;
    }
  }
};
