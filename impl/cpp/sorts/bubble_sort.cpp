#include <utility>

#include "../sorts.hpp"

namespace sortlab {

// Bubble sort with early exit; pass p scans a[0 .. n-1-p).
void bubble_sort(std::vector<std::int64_t>& a) {
    const size_t n = a.size();
    for (size_t p = 0; p + 1 < n; p++) {
        bool swapped = false;
        for (size_t j = 0; j < n - 1 - p; j++) {
            if (a[j] > a[j + 1]) {
                std::swap(a[j], a[j + 1]);
                swapped = true;
            }
        }
        if (!swapped) break;
    }
}

}  // namespace sortlab
