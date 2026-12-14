#pragma once

// Every algorithm sorts `a` in place, ascending.
// Add a new algorithm: sorts/<algorithm_id>.cpp, a declaration here and a row in run.cpp.

#include <cstdint>
#include <vector>

namespace sortlab {

void bubble_sort(std::vector<std::int64_t>& a);
void cocktail_shaker_sort(std::vector<std::int64_t>& a);
void gnome_sort(std::vector<std::int64_t>& a);
void odd_even_sort(std::vector<std::int64_t>& a);
void selection_sort(std::vector<std::int64_t>& a);
void pancake_sort(std::vector<std::int64_t>& a);
void cycle_sort(std::vector<std::int64_t>& a);
void insertion_sort(std::vector<std::int64_t>& a);
void binary_insertion_sort(std::vector<std::int64_t>& a);
void shell_sort(std::vector<std::int64_t>& a);
void comb_sort(std::vector<std::int64_t>& a);
void merge_sort(std::vector<std::int64_t>& a);
void merge_sort_bottom_up(std::vector<std::int64_t>& a);
void quick_sort_hoare(std::vector<std::int64_t>& a);
void quick_sort_lomuto(std::vector<std::int64_t>& a);
void quick_sort_3way(std::vector<std::int64_t>& a);
void intro_sort(std::vector<std::int64_t>& a);
void heap_sort(std::vector<std::int64_t>& a);
void counting_sort(std::vector<std::int64_t>& a);
void pigeonhole_sort(std::vector<std::int64_t>& a);
void radix_sort_lsd(std::vector<std::int64_t>& a);
void gravity_sort(std::vector<std::int64_t>& a);
void builtin_sort(std::vector<std::int64_t>& a);

}  // namespace sortlab
