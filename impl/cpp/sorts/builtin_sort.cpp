#include <algorithm>

#include "../sorts.hpp"

namespace sortlab {

// The standard library's std::sort; which algorithm that is depends on the library
// (an introsort in libstdc++ and libc++).
void builtin_sort(std::vector<std::int64_t>& a) {
    std::sort(a.begin(), a.end());
}

}  // namespace sortlab
