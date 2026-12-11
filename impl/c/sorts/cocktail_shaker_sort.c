#include "../sorts.h"

/* Cocktail shaker sort: bubble passes alternating forward and backward. */
void cocktail_shaker_sort(int64_t *a, size_t n) {
    if (n < 2) return;
    size_t lo = 0, hi = n - 1;
    while (lo < hi) {
        int swapped = 0;
        for (size_t j = lo; j < hi; j++) {
            if (a[j] > a[j + 1]) {
                int64_t t = a[j];
                a[j] = a[j + 1];
                a[j + 1] = t;
                swapped = 1;
            }
        }
        hi--;
        if (!swapped) break;
        swapped = 0;
        for (size_t j = hi; j-- > lo;) { /* j = hi - 1 down to lo */
            if (a[j] > a[j + 1]) {
                int64_t t = a[j];
                a[j] = a[j + 1];
                a[j + 1] = t;
                swapped = 1;
            }
        }
        lo++;
        if (!swapped) break;
    }
}
