#include <algorithm>
#include <array>

#include "../sorts.hpp"

namespace sortlab {

// LSD radix sort, base 10, on keys x - min (so negatives work).
void radix_sort_lsd(std::vector<std::int64_t>& a) {
    const size_t n = a.size();
    if (n < 2) return;
    const auto [lo_it, hi_it] = std::minmax_element(a.begin(), a.end());
    const std::int64_t lo = *lo_it;
    const std::uint64_t span = static_cast<std::uint64_t>(*hi_it - lo);
    std::vector<std::int64_t> out(n);
    std::array<size_t, 10> count{};
    for (std::uint64_t exp = 1; span / exp > 0; exp *= 10) {
        count.fill(0);
        for (std::int64_t x : a) count[static_cast<std::uint64_t>(x - lo) / exp % 10]++;
        for (int d = 1; d < 10; d++) count[d] += count[d - 1];
        for (size_t i = n; i-- > 0;) out[--count[static_cast<std::uint64_t>(a[i] - lo) / exp % 10]] = a[i];
        std::copy(out.begin(), out.end(), a.begin());
    }
}

}  // namespace sortlab
