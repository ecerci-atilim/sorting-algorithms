#include "../sorts.h"

#define SMALL 16 /* ranges this size or smaller are left for the final insertion sort */

static void swap(int64_t *a, size_t i, size_t j) {
    int64_t t = a[i];
    a[i] = a[j];
    a[j] = t;
}

/* heap-sort's sift-down on the max-heap a[base..base+size): heap index k is a[base + k]. */
static void sift_down(int64_t *a, size_t base, size_t i, size_t size) {
    for (;;) {
        size_t child = 2 * i + 1;
        if (child >= size) return;
        if (child + 1 < size && a[base + child + 1] > a[base + child]) child++;
        if (a[base + child] <= a[base + i]) return;
        swap(a, base + i, base + child);
        i = child;
    }
}

/* heap-sort on a[lo..hi] (inclusive). */
static void heap_sort_range(int64_t *a, size_t lo, size_t hi) {
    size_t size = hi - lo + 1;
    for (size_t i = size / 2; i-- > 0;) sift_down(a, lo, i, size);
    for (size_t end = size; end-- > 1;) {
        swap(a, lo, lo + end);
        sift_down(a, lo, 0, end);
    }
}

/* Hoare partition of a[lo..hi] around the value pivot, as in quick-sort-hoare. */
static ptrdiff_t partition(int64_t *a, ptrdiff_t lo, ptrdiff_t hi, int64_t pivot) {
    ptrdiff_t i = lo - 1, j = hi + 1;
    for (;;) {
        do i++; while (a[i] < pivot);
        do j--; while (a[j] > pivot);
        if (i >= j) return j;
        swap(a, (size_t)i, (size_t)j);
    }
}

/* Quick sort on a[lo..hi] (inclusive) down to ranges of SMALL elements, with heap
 * sort once depth runs out. Recurses into the smaller part only. */
static void intro_loop(int64_t *a, ptrdiff_t lo, ptrdiff_t hi, int depth) {
    while (hi - lo + 1 > SMALL) {
        if (depth == 0) {
            heap_sort_range(a, (size_t)lo, (size_t)hi);
            return;
        }
        depth--;
        ptrdiff_t mid = lo + (hi - lo) / 2;
        int64_t x = a[lo], y = a[mid], z = a[hi];
        int64_t pivot = x < y ? (y < z ? y : (x < z ? z : x)) : (x < z ? x : (y < z ? z : y));
        ptrdiff_t p = partition(a, lo, hi, pivot);
        if (p - lo < hi - p) {
            intro_loop(a, lo, p, depth);
            lo = p + 1;
        } else {
            intro_loop(a, p + 1, hi, depth);
            hi = p;
        }
    }
}

/* Intro sort: median-of-three quick sort with a heap sort fallback at depth
 * 2 * floor(log2 n), then one insertion sort pass over the whole array. */
void intro_sort(int64_t *a, size_t n) {
    if (n < 2) return;
    int lg = 0;
    for (size_t m = n; m > 1; m /= 2) lg++;
    intro_loop(a, 0, (ptrdiff_t)n - 1, 2 * lg);
    for (size_t i = 1; i < n; i++) { /* insertion-sort */
        int64_t key = a[i];
        size_t j = i;
        while (j > 0 && a[j - 1] > key) {
            a[j] = a[j - 1];
            j--;
        }
        a[j] = key;
    }
}
