#include "../sorts.h"

/* Reverse a[0..k] (inclusive), the only way pancake sort changes the array. */
static void flip(int64_t *a, size_t k) {
    for (size_t i = 0, j = k; i < j; i++, j--) {
        int64_t t = a[i];
        a[i] = a[j];
        a[j] = t;
    }
}

/* Pancake sort: flip the largest unsorted value to the top, then down into place. */
void pancake_sort(int64_t *a, size_t n) {
    for (size_t size = n; size > 1; size--) {
        size_t m = 0;
        for (size_t i = 1; i < size; i++) {
            if (a[i] > a[m]) m = i;
        }
        if (m != size - 1) {
            if (m != 0) flip(a, m);
            flip(a, size - 1);
        }
    }
}
