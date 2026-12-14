#include "../sorts.hpp"

namespace sortlab {

// Insertion sort that finds the insertion point by binary search, then shifts.
void binary_insertion_sort(std::vector<std::int64_t>& a) {
    for (size_t i = 1; i < a.size(); i++) {
        const std::int64_t key = a[i];
        // First position in a[0..i) whose value is greater than key.
        size_t lo = 0, hi = i;
        while (lo < hi) {
            const size_t mid = lo + (hi - lo) / 2;
            if (key < a[mid]) hi = mid;
            else lo = mid + 1;
        }
        for (size_t j = i; j > lo; j--) a[j] = a[j - 1];
        a[lo] = key;
    }
}

}  // namespace sortlab
