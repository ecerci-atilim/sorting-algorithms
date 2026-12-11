#include "../sorts.hpp"

namespace sortlab {

// Sorts a[lo..hi) using buf as scratch space.
static void merge_sort_range(std::vector<std::int64_t>& a, std::vector<std::int64_t>& buf,
                             size_t lo, size_t hi) {
    if (hi - lo < 2) return;
    const size_t mid = lo + (hi - lo) / 2;
    merge_sort_range(a, buf, lo, mid);
    merge_sort_range(a, buf, mid, hi);
    for (size_t k = lo; k < hi; k++) buf[k] = a[k];
    size_t i = lo, j = mid;
    for (size_t k = lo; k < hi; k++) {
        if (j >= hi || (i < mid && buf[i] <= buf[j])) a[k] = buf[i++];
        else a[k] = buf[j++];
    }
}

// Top-down merge sort with one auxiliary buffer allocated once.
void merge_sort(std::vector<std::int64_t>& a) {
    if (a.size() < 2) return;
    std::vector<std::int64_t> buf(a.size());
    merge_sort_range(a, buf, 0, a.size());
}

}  // namespace sortlab
