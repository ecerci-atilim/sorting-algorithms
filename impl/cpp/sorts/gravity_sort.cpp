#include <algorithm>

#include "../sorts.hpp"

namespace sortlab {

// Gravity (bead) sort: drop the beads rod by rod, top rod first, toward the end.
void gravity_sort(std::vector<std::int64_t>& a) {
    const size_t n = a.size();
    if (n < 2) return;
    const auto [lo_it, hi_it] = std::minmax_element(a.begin(), a.end());
    const std::int64_t lo = *lo_it, hi = *hi_it;
    std::vector<std::int64_t> keys(n);
    std::vector<size_t> cnt(static_cast<size_t>(hi - lo) + 1, 0);  // cnt[v] = keys equal to v
    for (size_t i = 0; i < n; i++) {
        keys[i] = a[i] - lo;
        cnt[keys[i]]++;
    }
    // a[i] stays lo + the number of beads in row i.
    size_t c = 0;  // beads on rod t = keys > t
    for (std::int64_t t = hi - lo - 1; t >= 0; t--) {
        c += cnt[t + 1];
        const size_t first = n - c;
        for (size_t i = 0; i < n; i++) {
            const bool loses = keys[i] > t;
            const bool gains = i >= first;
            if (loses != gains) a[i] += gains ? 1 : -1;
        }
    }
}

}  // namespace sortlab
