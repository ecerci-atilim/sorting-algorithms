#include "../sorts.h"

static void swap(int64_t *a, ptrdiff_t i, ptrdiff_t j) {
    int64_t t = a[i];
    a[i] = a[j];
    a[j] = t;
}

/* Lomuto partition of a[lo..hi] around the middle element, moved to a[hi] first.
 * Returns the pivot's final index. */
static ptrdiff_t partition(int64_t *a, ptrdiff_t lo, ptrdiff_t hi) {
    swap(a, lo + (hi - lo) / 2, hi);
    int64_t pivot = a[hi];
    ptrdiff_t i = lo;
    for (ptrdiff_t j = lo; j < hi; j++) {
        if (a[j] < pivot) {
            if (i != j) swap(a, i, j);
            i++;
        }
    }
    if (i != hi) swap(a, i, hi);
    return i;
}

/* Sorts a[lo..hi] (inclusive). Recurses into the smaller part only. */
static void quick_sort_range(int64_t *a, ptrdiff_t lo, ptrdiff_t hi) {
    while (lo < hi) {
        ptrdiff_t p = partition(a, lo, hi);
        if (p - lo < hi - p) {
            quick_sort_range(a, lo, p - 1);
            lo = p + 1;
        } else {
            quick_sort_range(a, p + 1, hi);
            hi = p - 1;
        }
    }
}

void quick_sort_lomuto(int64_t *a, size_t n) {
    if (n > 1) quick_sort_range(a, 0, (ptrdiff_t)n - 1);
}
