#include "../sorts.h"

/* Comb sort: bubble sort over a gap that shrinks by a factor of 1.3. */
void comb_sort(int64_t *a, size_t n) {
    size_t gap = n;
    int swapped = 1;
    while (gap > 1 || swapped) {
        gap = gap * 10 / 13;
        if (gap < 1) gap = 1;
        swapped = 0;
        for (size_t i = 0; i + gap < n; i++) {
            if (a[i] > a[i + gap]) {
                int64_t t = a[i];
                a[i] = a[i + gap];
                a[i + gap] = t;
                swapped = 1;
            }
        }
    }
}
