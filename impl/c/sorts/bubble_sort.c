#include "../sorts.h"

/* Bubble sort with early exit; pass p scans a[0 .. n-1-p). */
void bubble_sort(int64_t *a, size_t n) {
    for (size_t p = 0; p + 1 < n; p++) {
        int swapped = 0;
        for (size_t j = 0; j < n - 1 - p; j++) {
            if (a[j] > a[j + 1]) {
                int64_t t = a[j];
                a[j] = a[j + 1];
                a[j + 1] = t;
                swapped = 1;
            }
        }
        if (!swapped) break;
    }
}
