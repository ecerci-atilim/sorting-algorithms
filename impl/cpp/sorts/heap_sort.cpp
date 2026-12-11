#include <utility>

#include "../sorts.hpp"

namespace sortlab {

// Move a[i] down the max-heap a[0..n) until both children are not larger.
static void sift_down(std::vector<std::int64_t>& a, size_t i, size_t n) {
    for (;;) {
        size_t child = 2 * i + 1;
        if (child >= n) return;
        if (child + 1 < n && a[child + 1] > a[child]) child++;
        if (a[child] <= a[i]) return;
        std::swap(a[i], a[child]);
        i = child;
    }
}

// Heap sort: Floyd heap construction, then repeated root extraction.
void heap_sort(std::vector<std::int64_t>& a) {
    const size_t n = a.size();
    for (size_t i = n / 2; i-- > 0;) sift_down(a, i, n);
    for (size_t end = n; end-- > 1;) {
        std::swap(a[0], a[end]);
        sift_down(a, 0, end);
    }
}

}  // namespace sortlab
