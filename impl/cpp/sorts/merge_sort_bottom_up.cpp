#include <algorithm>

#include "../sorts.hpp"

namespace sortlab {

// Bottom-up merge sort: merges neighbouring runs of width 1, 2, 4, ... through
// one auxiliary buffer allocated once.
void merge_sort_bottom_up(std::vector<std::int64_t>& a) {
    const size_t n = a.size();
    if (n < 2) return;
    std::vector<std::int64_t> buf(n);
    for (size_t width = 1; width < n; width *= 2) {
        for (size_t lo = 0; lo + width < n; lo += 2 * width) {
            const size_t mid = lo + width;
            const size_t hi = std::min(lo + 2 * width, n);
            for (size_t k = lo; k < hi; k++) buf[k] = a[k];
            size_t i = lo, j = mid;
            for (size_t k = lo; k < hi; k++) {
                if (j >= hi || (i < mid && buf[i] <= buf[j])) a[k] = buf[i++];
                else a[k] = buf[j++];
            }
        }
    }
}

}  // namespace sortlab
