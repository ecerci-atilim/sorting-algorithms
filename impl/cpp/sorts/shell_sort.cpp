#include "../sorts.hpp"

namespace sortlab {

// Shell sort with Knuth's gap sequence 1, 4, 13, 40, ...
void shell_sort(std::vector<std::int64_t>& a) {
    const size_t n = a.size();
    size_t h = 1;
    while (h < n / 3) h = 3 * h + 1;
    for (; h >= 1; h /= 3) {
        for (size_t i = h; i < n; i++) {
            const std::int64_t key = a[i];
            size_t j = i;
            while (j >= h && a[j - h] > key) {
                a[j] = a[j - h];
                j -= h;
            }
            a[j] = key;
        }
    }
}

}  // namespace sortlab
