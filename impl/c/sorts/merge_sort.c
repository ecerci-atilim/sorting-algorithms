#include <stdio.h>
#include <stdlib.h>

#include "../sorts.h"

/* Sorts a[lo..hi) using buf as scratch space. */
static void merge_sort_range(int64_t *a, int64_t *buf, size_t lo, size_t hi) {
    if (hi - lo < 2) return;
    size_t mid = lo + (hi - lo) / 2;
    merge_sort_range(a, buf, lo, mid);
    merge_sort_range(a, buf, mid, hi);
    for (size_t k = lo; k < hi; k++) buf[k] = a[k];
    size_t i = lo, j = mid;
    for (size_t k = lo; k < hi; k++) {
        if (j >= hi || (i < mid && buf[i] <= buf[j])) a[k] = buf[i++];
        else a[k] = buf[j++];
    }
}

/* Top-down merge sort with one auxiliary buffer allocated once. */
void merge_sort(int64_t *a, size_t n) {
    if (n < 2) return;
    int64_t *buf = malloc(n * sizeof *buf);
    if (!buf) {
        fprintf(stderr, "merge_sort: out of memory\n");
        exit(1);
    }
    merge_sort_range(a, buf, 0, n);
    free(buf);
}
