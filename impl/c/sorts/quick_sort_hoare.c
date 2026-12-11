#include "../sorts.h"

/* Hoare partition of a[lo..hi] around the middle element's value. */
static ptrdiff_t partition(int64_t *a, ptrdiff_t lo, ptrdiff_t hi) {
    int64_t pivot = a[lo + (hi - lo) / 2];
    ptrdiff_t i = lo - 1, j = hi + 1;
    for (;;) {
        do i++; while (a[i] < pivot);
        do j--; while (a[j] > pivot);
        if (i >= j) return j;
        int64_t t = a[i];
        a[i] = a[j];
        a[j] = t;
    }
}

/* Sorts a[lo..hi] (inclusive). Recurses into the smaller part only. */
static void quick_sort_range(int64_t *a, ptrdiff_t lo, ptrdiff_t hi) {
    while (lo < hi) {
        ptrdiff_t p = partition(a, lo, hi);
        if (p - lo < hi - p) {
            quick_sort_range(a, lo, p);
            lo = p + 1;
        } else {
            quick_sort_range(a, p + 1, hi);
            hi = p;
        }
    }
}

void quick_sort_hoare(int64_t *a, size_t n) {
    if (n > 1) quick_sort_range(a, 0, (ptrdiff_t)n - 1);
}
