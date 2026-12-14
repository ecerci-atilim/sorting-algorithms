#include <stdlib.h>

#include "../sorts.h"

/* Three-way comparison; unlike x - y it cannot overflow. */
static int compare(const void *p, const void *q) {
    int64_t x = *(const int64_t *)p, y = *(const int64_t *)q;
    return (x > y) - (x < y);
}

/* The C library's qsort; which algorithm that is depends on the C library. */
void builtin_sort(int64_t *a, size_t n) {
    qsort(a, n, sizeof *a, compare);
}
