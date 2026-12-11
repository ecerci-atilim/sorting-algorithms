#include <stdio.h>
#include <stdlib.h>

#include "../sorts.h"

/* Gravity (bead) sort: drop the beads rod by rod, top rod first, toward the end. */
void gravity_sort(int64_t *a, size_t n) {
    if (n < 2) return;
    int64_t lo = a[0], hi = a[0];
    for (size_t i = 1; i < n; i++) {
        if (a[i] < lo) lo = a[i];
        if (a[i] > hi) hi = a[i];
    }
    int64_t *keys = malloc(n * sizeof *keys);
    size_t *cnt = calloc((size_t)(hi - lo) + 1, sizeof *cnt); /* cnt[v] = keys equal to v */
    if (!keys || !cnt) {
        fprintf(stderr, "gravity_sort: out of memory (value range too large)\n");
        exit(1);
    }
    for (size_t i = 0; i < n; i++) {
        keys[i] = a[i] - lo;
        cnt[keys[i]]++;
    }
    /* a[i] stays lo + the number of beads in row i. */
    size_t c = 0; /* beads on rod t = keys > t */
    for (int64_t t = hi - lo - 1; t >= 0; t--) {
        c += cnt[t + 1];
        size_t first = n - c;
        for (size_t i = 0; i < n; i++) {
            int loses = keys[i] > t;
            int gains = i >= first;
            if (loses != gains) a[i] += gains ? 1 : -1;
        }
    }
    free(cnt);
    free(keys);
}
