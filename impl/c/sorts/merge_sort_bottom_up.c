#include <stdio.h>
#include <stdlib.h>

#include "../sorts.h"

/* Bottom-up merge sort: merges neighbouring runs of width 1, 2, 4, ... through
 * one auxiliary buffer allocated once. */
void merge_sort_bottom_up(int64_t *a, size_t n) {
    if (n < 2) return;
    int64_t *buf = malloc(n * sizeof *buf);
    if (!buf) {
        fprintf(stderr, "merge_sort_bottom_up: out of memory\n");
        exit(1);
    }
    for (size_t width = 1; width < n; width *= 2) {
        for (size_t lo = 0; lo + width < n; lo += 2 * width) {
            size_t mid = lo + width;
            size_t hi = lo + 2 * width < n ? lo + 2 * width : n;
            for (size_t k = lo; k < hi; k++) buf[k] = a[k];
            size_t i = lo, j = mid;
            for (size_t k = lo; k < hi; k++) {
                if (j >= hi || (i < mid && buf[i] <= buf[j])) a[k] = buf[i++];
                else a[k] = buf[j++];
            }
        }
    }
    free(buf);
}
