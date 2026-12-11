#include <utility>

#include "../sorts.hpp"

namespace sortlab {

namespace {

// Reverse a[0..k] (inclusive), the only way pancake sort changes the array.
void flip(std::vector<std::int64_t>& a, size_t k) {
    for (size_t i = 0, j = k; i < j; i++, j--) std::swap(a[i], a[j]);
}

}  // namespace

// Pancake sort: flip the largest unsorted value to the top, then down into place.
void pancake_sort(std::vector<std::int64_t>& a) {
    for (size_t size = a.size(); size > 1; size--) {
        size_t m = 0;
        for (size_t i = 1; i < size; i++) {
            if (a[i] > a[m]) m = i;
        }
        if (m != size - 1) {
            if (m != 0) flip(a, m);
            flip(a, size - 1);
        }
    }
}

}  // namespace sortlab
