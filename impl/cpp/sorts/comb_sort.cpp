#include <algorithm>
#include <utility>

#include "../sorts.hpp"

namespace sortlab {

// Comb sort: bubble sort over a gap that shrinks by a factor of 1.3.
void comb_sort(std::vector<std::int64_t>& a) {
    const size_t n = a.size();
    size_t gap = n;
    bool swapped = true;
    while (gap > 1 || swapped) {
        gap = std::max<size_t>(1, gap * 10 / 13);
        swapped = false;
        for (size_t i = 0; i + gap < n; i++) {
            if (a[i] > a[i + gap]) {
                std::swap(a[i], a[i + gap]);
                swapped = true;
            }
        }
    }
}

}  // namespace sortlab
