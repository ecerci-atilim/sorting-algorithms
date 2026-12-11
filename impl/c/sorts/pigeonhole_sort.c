#include <stdio.h>
#include <stdlib.h>

#include "../sorts.h"

/* A pigeonhole: a growable list of values. */
typedef struct {
    int64_t *items;
    size_t len, cap;
} hole;

static void push(hole *h, int64_t x) {
    if (h->len == h->cap) {
        h->cap = h->cap ? 2 * h->cap : 4;
        int64_t *grown = realloc(h->items, h->cap * sizeof *grown);
        if (!grown) {
            fprintf(stderr, "pigeonhole_sort: out of memory\n");
            exit(1);
        }
        h->items = grown;
    }
    h->items[h->len++] = x;
}

/* Pigeonhole sort: one list per possible value, emptied back in key order. */
void pigeonhole_sort(int64_t *a, size_t n) {
    if (n < 2) return;
    int64_t lo = a[0], hi = a[0];
    for (size_t i = 1; i < n; i++) {
        if (a[i] < lo) lo = a[i];
        if (a[i] > hi) hi = a[i];
    }
    size_t k = (size_t)(hi - lo) + 1;
    hole *holes = calloc(k, sizeof *holes);
    if (!holes) {
        fprintf(stderr, "pigeonhole_sort: out of memory (value range too large)\n");
        exit(1);
    }
    for (size_t i = 0; i < n; i++) push(&holes[a[i] - lo], a[i]);
    size_t out = 0;
    for (size_t h = 0; h < k; h++) {
        for (size_t j = 0; j < holes[h].len; j++) a[out++] = holes[h].items[j];
        free(holes[h].items);
    }
    free(holes);
}
