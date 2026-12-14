#include <cstddef>
#include <utility>

#include "../sorts.hpp"

namespace sortlab {

// Lomuto partition of a[lo..hi] around the middle element, moved to a[hi] first.
// Returns the pivot's final index.
static std::ptrdiff_t partition(std::vector<std::int64_t>& a, std::ptrdiff_t lo, std::ptrdiff_t hi) {
    std::swap(a[lo + (hi - lo) / 2], a[hi]);
    const std::int64_t pivot = a[hi];
    std::ptrdiff_t i = lo;
    for (std::ptrdiff_t j = lo; j < hi; j++) {
        if (a[j] < pivot) {
            if (i != j) std::swap(a[i], a[j]);
            i++;
        }
    }
    if (i != hi) std::swap(a[i], a[hi]);
    return i;
}

// Sorts a[lo..hi] (inclusive). Recurses into the smaller part only.
static void quick_sort_range(std::vector<std::int64_t>& a, std::ptrdiff_t lo, std::ptrdiff_t hi) {
    while (lo < hi) {
        const std::ptrdiff_t p = partition(a, lo, hi);
        if (p - lo < hi - p) {
            quick_sort_range(a, lo, p - 1);
            lo = p + 1;
        } else {
            quick_sort_range(a, p + 1, hi);
            hi = p - 1;
        }
    }
}

void quick_sort_lomuto(std::vector<std::int64_t>& a) {
    if (a.size() > 1) quick_sort_range(a, 0, static_cast<std::ptrdiff_t>(a.size()) - 1);
}

}  // namespace sortlab
