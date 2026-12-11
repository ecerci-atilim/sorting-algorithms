#include <utility>

#include "../sorts.hpp"

namespace sortlab {

// Gnome sort: step forward while the pair is in order, otherwise swap and step back.
void gnome_sort(std::vector<std::int64_t>& a) {
    const size_t n = a.size();
    size_t i = 0;
    while (i < n) {
        if (i == 0 || a[i - 1] <= a[i]) {
            i++;
        } else {
            std::swap(a[i - 1], a[i]);
            i--;
        }
    }
}

}  // namespace sortlab
