#ifndef SORTLAB_SORTS_H
#define SORTLAB_SORTS_H

/* Every algorithm sorts a[0..n) in place, ascending.
 * Add a new algorithm: sorts/<algorithm_id>.c, a declaration here and a row in run.c. */

#include <stddef.h>
#include <stdint.h>

void bubble_sort(int64_t *a, size_t n);
void cocktail_shaker_sort(int64_t *a, size_t n);
void gnome_sort(int64_t *a, size_t n);
void odd_even_sort(int64_t *a, size_t n);
void selection_sort(int64_t *a, size_t n);
void pancake_sort(int64_t *a, size_t n);
void cycle_sort(int64_t *a, size_t n);
void insertion_sort(int64_t *a, size_t n);
void binary_insertion_sort(int64_t *a, size_t n);
void shell_sort(int64_t *a, size_t n);
void comb_sort(int64_t *a, size_t n);
void merge_sort(int64_t *a, size_t n);
void merge_sort_bottom_up(int64_t *a, size_t n);
void quick_sort_hoare(int64_t *a, size_t n);
void quick_sort_lomuto(int64_t *a, size_t n);
void quick_sort_3way(int64_t *a, size_t n);
void intro_sort(int64_t *a, size_t n);
void heap_sort(int64_t *a, size_t n);
void counting_sort(int64_t *a, size_t n);
void pigeonhole_sort(int64_t *a, size_t n);
void radix_sort_lsd(int64_t *a, size_t n);
void gravity_sort(int64_t *a, size_t n);
void builtin_sort(int64_t *a, size_t n);

#endif
