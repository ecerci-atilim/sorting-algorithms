#include <utility>

#include "../sorts.hpp"

namespace sortlab {

namespace {

// Final position of item: start plus the number of smaller values after start.
size_t place(const std::vector<std::int64_t>& a, size_t start, std::int64_t item) {
    size_t pos = start;
    for (size_t i = start + 1; i < a.size(); i++) {
        if (a[i] < item) pos++;
    }
    return pos;
}

}  // namespace

// Cycle sort: follow each permutation cycle, writing every value straight into place.
void cycle_sort(std::vector<std::int64_t>& a) {
    for (size_t start = 0; start + 1 < a.size(); start++) {
        std::int64_t item = a[start];
        size_t pos = place(a, start, item);
        if (pos == start) continue;
        while (item == a[pos]) pos++;
        std::swap(item, a[pos]);
        while (pos != start) {
            pos = place(a, start, item);
            while (item == a[pos]) pos++;
            std::swap(item, a[pos]);
        }
    }
}

}  // namespace sortlab
