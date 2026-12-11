#include <utility>

#include "../sorts.hpp"

namespace sortlab {

// Selection sort: swap the first minimum of a[i..n) into position i.
void selection_sort(std::vector<std::int64_t>& a) {
    const size_t n = a.size();
    for (size_t i = 0; i + 1 < n; i++) {
        size_t m = i;
        for (size_t j = i + 1; j < n; j++) {
            if (a[j] < a[m]) m = j;
        }
        if (m != i) std::swap(a[i], a[m]);
    }
}

}  // namespace sortlab
