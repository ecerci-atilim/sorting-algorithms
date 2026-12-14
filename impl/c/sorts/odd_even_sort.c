#include "../sorts.h"

/* Odd-even sort: rounds of an odd phase (pairs at 1, 3, ...) and an even phase
 * (pairs at 0, 2, ...), until a round makes no swap. */
void odd_even_sort(int64_t *a, size_t n) {
    int swapped = 1;
    while (swapped) {
        swapped = 0;
        for (int start = 1; start >= 0; start--) {
            for (size_t i = (size_t)start; i + 1 < n; i += 2) {
                if (a[i] > a[i + 1]) {
                    int64_t t = a[i];
                    a[i] = a[i + 1];
                    a[i + 1] = t;
                    swapped = 1;
                }
            }
        }
    }
}
