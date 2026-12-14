"use strict";

const SMALL = 16; // ranges this size or smaller are left for the final insertion sort

function swap(a, i, j) {
  const t = a[i];
  a[i] = a[j];
  a[j] = t;
}

// heap-sort's sift-down on the heap a[base..base+size).
function siftDown(a, base, i, size) {
  for (;;) {
    let child = 2 * i + 1;
    if (child >= size) return;
    if (child + 1 < size && a[base + child + 1] > a[base + child]) child++;
    if (a[base + child] <= a[base + i]) return;
    swap(a, base + i, base + child);
    i = child;
  }
}

function heapSort(a, lo, hi) {
  const size = hi - lo + 1;
  for (let i = Math.floor(size / 2) - 1; i >= 0; i--) siftDown(a, lo, i, size);
  for (let end = size - 1; end > 0; end--) {
    swap(a, lo, lo + end);
    siftDown(a, lo, 0, end);
  }
}

// Hoare partition of a[lo..hi] around the value pivot, as in quick-sort-hoare.
function partition(a, lo, hi, pivot) {
  let i = lo - 1;
  let j = hi + 1;
  for (;;) {
    do i++; while (a[i] < pivot);
    do j--; while (a[j] > pivot);
    if (i >= j) return j;
    swap(a, i, j);
  }
}

function loop(a, lo, hi, depth) {
  while (hi - lo + 1 > SMALL) {
    if (depth === 0) {
      heapSort(a, lo, hi);
      return;
    }
    depth--;
    const mid = lo + ((hi - lo) >> 1);
    const x = a[lo];
    const y = a[mid];
    const z = a[hi];
    let pivot;
    if (x < y) pivot = y < z ? y : x < z ? z : x;
    else pivot = x < z ? x : y < z ? z : y;
    const p = partition(a, lo, hi, pivot);
    if (p - lo < hi - p) {
      loop(a, lo, p, depth);
      lo = p + 1;
    } else {
      loop(a, p + 1, hi, depth);
      hi = p;
    }
  }
}

module.exports = function introSort(a) {
  const n = a.length;
  if (n < 2) return;
  let lg = 0;
  for (let m = n; m > 1; m = Math.floor(m / 2)) lg++;
  loop(a, 0, n - 1, 2 * lg);
  for (let i = 1; i < n; i++) { // insertion-sort
    const key = a[i];
    let j = i;
    while (j > 0 && a[j - 1] > key) {
      a[j] = a[j - 1];
      j--;
    }
    a[j] = key;
  }
};
