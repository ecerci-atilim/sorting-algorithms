#include <algorithm>

#include "../sorts.hpp"

namespace sortlab {

// Stable counting sort over the value range [min, max].
void counting_sort(std::vector<std::int64_t>& a) {
    const size_t n = a.size();
    if (n < 2) return;
    const auto [lo_it, hi_it] = std::minmax_element(a.begin(), a.end());
    const std::int64_t lo = *lo_it, hi = *hi_it;
    std::vector<size_t> count(static_cast<size_t>(hi - lo) + 1, 0);
    for (std::int64_t x : a) count[x - lo]++;
    for (size_t v = 1; v < count.size(); v++) count[v] += count[v - 1];  // end position of value v
    std::vector<std::int64_t> out(n);
    for (size_t i = n; i-- > 0;) out[--count[a[i] - lo]] = a[i];
    std::copy(out.begin(), out.end(), a.begin());
}

}  // namespace sortlab
