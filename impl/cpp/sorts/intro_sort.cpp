#include <cstddef>
#include <utility>

#include "../sorts.hpp"

namespace sortlab {

constexpr std::ptrdiff_t SMALL = 16;  // ranges this size or smaller are left for the final insertion sort

// heap-sort's sift-down on the max-heap a[base..base+size): heap index k is a[base + k].
static void sift_down(std::vector<std::int64_t>& a, size_t base, size_t i, size_t size) {
    for (;;) {
        size_t child = 2 * i + 1;
        if (child >= size) return;
        if (child + 1 < size && a[base + child + 1] > a[base + child]) child++;
        if (a[base + child] <= a[base + i]) return;
        std::swap(a[base + i], a[base + child]);
        i = child;
    }
}

// heap-sort on a[lo..hi] (inclusive).
static void heap_sort_range(std::vector<std::int64_t>& a, size_t lo, size_t hi) {
    const size_t size = hi - lo + 1;
    for (size_t i = size / 2; i-- > 0;) sift_down(a, lo, i, size);
    for (size_t end = size; end-- > 1;) {
        std::swap(a[lo], a[lo + end]);
        sift_down(a, lo, 0, end);
    }
}

// Hoare partition of a[lo..hi] around the value pivot, as in quick-sort-hoare.
static std::ptrdiff_t partition(std::vector<std::int64_t>& a, std::ptrdiff_t lo, std::ptrdiff_t hi,
                                std::int64_t pivot) {
    std::ptrdiff_t i = lo - 1, j = hi + 1;
    for (;;) {
        do i++; while (a[i] < pivot);
        do j--; while (a[j] > pivot);
        if (i >= j) return j;
        std::swap(a[i], a[j]);
    }
}

// Quick sort on a[lo..hi] (inclusive) down to ranges of SMALL elements, with heap
// sort once depth runs out. Recurses into the smaller part only.
static void intro_loop(std::vector<std::int64_t>& a, std::ptrdiff_t lo, std::ptrdiff_t hi, int depth) {
    while (hi - lo + 1 > SMALL) {
        if (depth == 0) {
            heap_sort_range(a, static_cast<size_t>(lo), static_cast<size_t>(hi));
            return;
        }
        depth--;
        const std::ptrdiff_t mid = lo + (hi - lo) / 2;
        const std::int64_t x = a[lo], y = a[mid], z = a[hi];
        const std::int64_t pivot = x < y ? (y < z ? y : (x < z ? z : x)) : (x < z ? x : (y < z ? z : y));
        const std::ptrdiff_t p = partition(a, lo, hi, pivot);
        if (p - lo < hi - p) {
            intro_loop(a, lo, p, depth);
            lo = p + 1;
        } else {
            intro_loop(a, p + 1, hi, depth);
            hi = p;
        }
    }
}

// Intro sort: median-of-three quick sort with a heap sort fallback at depth
// 2 * floor(log2 n), then one insertion sort pass over the whole array.
void intro_sort(std::vector<std::int64_t>& a) {
    const size_t n = a.size();
    if (n < 2) return;
    int lg = 0;
    for (size_t m = n; m > 1; m /= 2) lg++;
    intro_loop(a, 0, static_cast<std::ptrdiff_t>(n) - 1, 2 * lg);
    for (size_t i = 1; i < n; i++) {  // insertion-sort
        const std::int64_t key = a[i];
        size_t j = i;
        while (j > 0 && a[j - 1] > key) {
            a[j] = a[j - 1];
            j--;
        }
        a[j] = key;
    }
}

}  // namespace sortlab
