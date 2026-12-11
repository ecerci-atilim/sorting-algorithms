#include <cstddef>
#include <utility>

#include "../sorts.hpp"

namespace sortlab {

// Hoare partition of a[lo..hi] around the middle element's value.
static std::ptrdiff_t partition(std::vector<std::int64_t>& a, std::ptrdiff_t lo, std::ptrdiff_t hi) {
    const std::int64_t pivot = a[lo + (hi - lo) / 2];
    std::ptrdiff_t i = lo - 1, j = hi + 1;
    for (;;) {
        do i++; while (a[i] < pivot);
        do j--; while (a[j] > pivot);
        if (i >= j) return j;
        std::swap(a[i], a[j]);
    }
}

// Sorts a[lo..hi] (inclusive). Recurses into the smaller part only.
static void quick_sort_range(std::vector<std::int64_t>& a, std::ptrdiff_t lo, std::ptrdiff_t hi) {
    while (lo < hi) {
        const std::ptrdiff_t p = partition(a, lo, hi);
        if (p - lo < hi - p) {
            quick_sort_range(a, lo, p);
            lo = p + 1;
        } else {
            quick_sort_range(a, p + 1, hi);
            hi = p;
        }
    }
}

void quick_sort_hoare(std::vector<std::int64_t>& a) {
    if (a.size() > 1) quick_sort_range(a, 0, static_cast<std::ptrdiff_t>(a.size()) - 1);
}

}  // namespace sortlab
