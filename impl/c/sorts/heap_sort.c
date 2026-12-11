#include "../sorts.h"

/* Move a[i] down the max-heap a[0..n) until both children are not larger. */
static void sift_down(int64_t *a, size_t i, size_t n) {
    for (;;) {
        size_t child = 2 * i + 1;
        if (child >= n) return;
        if (child + 1 < n && a[child + 1] > a[child]) child++;
        if (a[child] <= a[i]) return;
        int64_t t = a[i];
        a[i] = a[child];
        a[child] = t;
        i = child;
    }
}

/* Heap sort: Floyd heap construction, then repeated root extraction. */
void heap_sort(int64_t *a, size_t n) {
    for (size_t i = n / 2; i-- > 0;) sift_down(a, i, n);
    for (size_t end = n; end-- > 1;) {
        int64_t t = a[0];
        a[0] = a[end];
        a[end] = t;
        sift_down(a, 0, end);
    }
}
