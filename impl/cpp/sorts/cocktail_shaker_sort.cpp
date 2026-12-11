#include <utility>

#include "../sorts.hpp"

namespace sortlab {

// Cocktail shaker sort: bubble passes alternating forward and backward.
void cocktail_shaker_sort(std::vector<std::int64_t>& a) {
    if (a.size() < 2) return;
    size_t lo = 0, hi = a.size() - 1;
    while (lo < hi) {
        bool swapped = false;
        for (size_t j = lo; j < hi; j++) {
            if (a[j] > a[j + 1]) {
                std::swap(a[j], a[j + 1]);
                swapped = true;
            }
        }
        hi--;
        if (!swapped) break;
        swapped = false;
        for (size_t j = hi; j-- > lo;) {  // j = hi - 1 down to lo
            if (a[j] > a[j + 1]) {
                std::swap(a[j], a[j + 1]);
                swapped = true;
            }
        }
        lo++;
        if (!swapped) break;
    }
}

}  // namespace sortlab
