"use strict";

// Move a[i] down the max-heap a[0..n) until both children are not larger.
function siftDown(a, i, n) {
  for (;;) {
    let child = 2 * i + 1;
    if (child >= n) return;
    if (child + 1 < n && a[child + 1] > a[child]) child++;
    if (a[child] <= a[i]) return;
    const t = a[i];
    a[i] = a[child];
    a[child] = t;
    i = child;
  }
}

// Heap sort: Floyd heap construction, then repeated root extraction.
module.exports = function heapSort(a) {
  const n = a.length;
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) siftDown(a, i, n);
  for (let end = n - 1; end > 0; end--) {
    const t = a[0];
    a[0] = a[end];
    a[end] = t;
    siftDown(a, 0, end);
  }
};
