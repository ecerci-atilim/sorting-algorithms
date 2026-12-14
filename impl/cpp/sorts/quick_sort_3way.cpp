#include <cstddef>
#include <utility>

#include "../sorts.hpp"

namespace sortlab {

// Sorts a[lo..hi] (inclusive) with Dijkstra's three-way partition around the
// middle element's value. Recurses into the smaller outer part only.
static void quick_sort_range(std::vector<std::int64_t>& a, std::ptrdiff_t lo, std::ptrdiff_t hi) {
    while (lo < hi) {
        const std::int64_t pivot = a[lo + (hi - lo) / 2];
        std::ptrdiff_t lt = lo, i = lo, gt = hi;
        while (i <= gt) {
            const std::int64_t x = a[i];
            if (x < pivot) {
                if (lt != i) std::swap(a[lt], a[i]);
                lt++;
                i++;
            } else if (x > pivot) {
                if (i != gt) std::swap(a[i], a[gt]);
                gt--;
            } else {
                i++;
            }
        }
        // a[lo..lt) < pivot, a[lt..gt] == pivot, a(gt..hi] > pivot
        if (lt - lo < hi - gt) {
            quick_sort_range(a, lo, lt - 1);
            lo = gt + 1;
        } else {
            quick_sort_range(a, gt + 1, hi);
            hi = lt - 1;
        }
    }
}

void quick_sort_3way(std::vector<std::int64_t>& a) {
    if (a.size() > 1) quick_sort_range(a, 0, static_cast<std::ptrdiff_t>(a.size()) - 1);
}

}  // namespace sortlab
