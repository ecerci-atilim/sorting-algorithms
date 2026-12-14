#include <utility>

#include "../sorts.hpp"

namespace sortlab {

// Odd-even sort: rounds of an odd phase (pairs at 1, 3, ...) and an even phase
// (pairs at 0, 2, ...), until a round makes no swap.
void odd_even_sort(std::vector<std::int64_t>& a) {
    const size_t n = a.size();
    bool swapped = true;
    while (swapped) {
        swapped = false;
        for (int start = 1; start >= 0; start--) {
            for (size_t i = static_cast<size_t>(start); i + 1 < n; i += 2) {
                if (a[i] > a[i + 1]) {
                    std::swap(a[i], a[i + 1]);
                    swapped = true;
                }
            }
        }
    }
}

}  // namespace sortlab
