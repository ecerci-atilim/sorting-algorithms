#include "../sorts.h"

/* Final position of item: start plus the number of smaller values after start. */
static size_t place(const int64_t *a, size_t n, size_t start, int64_t item) {
    size_t pos = start;
    for (size_t i = start + 1; i < n; i++) {
        if (a[i] < item) pos++;
    }
    return pos;
}

/* Cycle sort: follow each permutation cycle, writing every value straight into place. */
void cycle_sort(int64_t *a, size_t n) {
    for (size_t start = 0; start + 1 < n; start++) {
        int64_t item = a[start];
        size_t pos = place(a, n, start, item);
        if (pos == start) continue;
        while (item == a[pos]) pos++;
        int64_t held = a[pos];
        a[pos] = item;
        item = held;
        while (pos != start) {
            pos = place(a, n, start, item);
            while (item == a[pos]) pos++;
            held = a[pos];
            a[pos] = item;
            item = held;
        }
    }
}
