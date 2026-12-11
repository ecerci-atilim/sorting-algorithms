#include "../sorts.h"

/* Selection sort: swap the first minimum of a[i..n) into position i. */
void selection_sort(int64_t *a, size_t n) {
    for (size_t i = 0; i + 1 < n; i++) {
        size_t m = i;
        for (size_t j = i + 1; j < n; j++) {
            if (a[j] < a[m]) m = j;
        }
        if (m != i) {
            int64_t t = a[i];
            a[i] = a[m];
            a[m] = t;
        }
    }
}
