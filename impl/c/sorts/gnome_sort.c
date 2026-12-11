#include "../sorts.h"

/* Gnome sort: step forward while the pair is in order, otherwise swap and step back. */
void gnome_sort(int64_t *a, size_t n) {
    size_t i = 0;
    while (i < n) {
        if (i == 0 || a[i - 1] <= a[i]) {
            i++;
        } else {
            int64_t t = a[i - 1];
            a[i - 1] = a[i];
            a[i] = t;
            i--;
        }
    }
}
