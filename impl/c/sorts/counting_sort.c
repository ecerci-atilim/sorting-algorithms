#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "../sorts.h"

/* Stable counting sort over the value range [min, max]. */
void counting_sort(int64_t *a, size_t n) {
    if (n < 2) return;
    int64_t lo = a[0], hi = a[0];
    for (size_t i = 1; i < n; i++) {
        if (a[i] < lo) lo = a[i];
        if (a[i] > hi) hi = a[i];
    }
    size_t k = (size_t)(hi - lo) + 1;
    size_t *count = calloc(k, sizeof *count);
    int64_t *out = malloc(n * sizeof *out);
    if (!count || !out) {
        fprintf(stderr, "counting_sort: out of memory (value range too large)\n");
        exit(1);
    }
    for (size_t i = 0; i < n; i++) count[a[i] - lo]++;
    for (size_t v = 1; v < k; v++) count[v] += count[v - 1]; /* end position of value v */
    for (size_t i = n; i-- > 0;) out[--count[a[i] - lo]] = a[i];
    memcpy(a, out, n * sizeof *a);
    free(out);
    free(count);
}
