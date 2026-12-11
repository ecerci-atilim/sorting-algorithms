#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "../sorts.h"

/* LSD radix sort, base 10, on keys x - min (so negatives work). */
void radix_sort_lsd(int64_t *a, size_t n) {
    if (n < 2) return;
    int64_t lo = a[0], hi = a[0];
    for (size_t i = 1; i < n; i++) {
        if (a[i] < lo) lo = a[i];
        if (a[i] > hi) hi = a[i];
    }
    uint64_t span = (uint64_t)(hi - lo);
    int64_t *out = malloc(n * sizeof *out);
    if (!out) {
        fprintf(stderr, "radix_sort_lsd: out of memory\n");
        exit(1);
    }
    size_t count[10];
    for (uint64_t exp = 1; span / exp > 0; exp *= 10) {
        memset(count, 0, sizeof count);
        for (size_t i = 0; i < n; i++) count[(uint64_t)(a[i] - lo) / exp % 10]++;
        for (int d = 1; d < 10; d++) count[d] += count[d - 1];
        for (size_t i = n; i-- > 0;) out[--count[(uint64_t)(a[i] - lo) / exp % 10]] = a[i];
        memcpy(a, out, n * sizeof *a);
    }
    free(out);
}
