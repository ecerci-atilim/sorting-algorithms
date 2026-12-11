#include <algorithm>

#include "../sorts.hpp"

namespace sortlab {

// Pigeonhole sort: one list per possible value, emptied back in key order.
void pigeonhole_sort(std::vector<std::int64_t>& a) {
    if (a.size() < 2) return;
    const auto [lo_it, hi_it] = std::minmax_element(a.begin(), a.end());
    const std::int64_t lo = *lo_it, hi = *hi_it;
    std::vector<std::vector<std::int64_t>> holes(static_cast<size_t>(hi - lo) + 1);
    for (std::int64_t x : a) holes[x - lo].push_back(x);
    size_t k = 0;
    for (const auto& hole : holes) {
        for (std::int64_t x : hole) a[k++] = x;
    }
}

}  // namespace sortlab
