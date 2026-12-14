#include "../sorts.h"

static void swap(int64_t *a, ptrdiff_t i, ptrdiff_t j) {
    int64_t t = a[i];
    a[i] = a[j];
    a[j] = t;
}

/* Sorts a[lo..hi] (inclusive) with Dijkstra's three-way partition around the
 * middle element's value. Recurses into the smaller outer part only. */
static void quick_sort_range(int64_t *a, ptrdiff_t lo, ptrdiff_t hi) {
    while (lo < hi) {
        int64_t pivot = a[lo + (hi - lo) / 2];
        ptrdiff_t lt = lo, i = lo, gt = hi;
        while (i <= gt) {
            int64_t x = a[i];
            if (x < pivot) {
                if (lt != i) swap(a, lt, i);
                lt++;
                i++;
            } else if (x > pivot) {
                if (i != gt) swap(a, i, gt);
                gt--;
            } else {
                i++;
            }
        }
        /* a[lo..lt) < pivot, a[lt..gt] == pivot, a(gt..hi] > pivot */
        if (lt - lo < hi - gt) {
            quick_sort_range(a, lo, lt - 1);
            lo = gt + 1;
        } else {
            quick_sort_range(a, gt + 1, hi);
            hi = lt - 1;
        }
    }
}

void quick_sort_3way(int64_t *a, size_t n) {
    if (n > 1) quick_sort_range(a, 0, (ptrdiff_t)n - 1);
}
