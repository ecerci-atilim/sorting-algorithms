#include "../sorts.hpp"

namespace sortlab {

// Insertion sort that shifts larger elements right instead of swapping.
void insertion_sort(std::vector<std::int64_t>& a) {
    for (size_t i = 1; i < a.size(); i++) {
        const std::int64_t key = a[i];
        size_t j = i;  // j is the gap; a[j - 1] is the element left of it
        while (j > 0 && a[j - 1] > key) {
            a[j] = a[j - 1];
            j--;
        }
        a[j] = key;
    }
}

}  // namespace sortlab
