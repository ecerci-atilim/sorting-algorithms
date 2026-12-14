//! Every algorithm sorts `a` in place, ascending.
//! Add a new algorithm: src/sorts/<algorithm_id>.rs, a `mod` line and a `lookup` arm here.

mod binary_insertion_sort;
mod bubble_sort;
mod builtin_sort;
mod cocktail_shaker_sort;
mod comb_sort;
mod counting_sort;
mod cycle_sort;
mod gnome_sort;
mod gravity_sort;
mod heap_sort;
mod insertion_sort;
mod intro_sort;
mod merge_sort;
mod merge_sort_bottom_up;
mod odd_even_sort;
mod pancake_sort;
mod pigeonhole_sort;
mod quick_sort_3way;
mod quick_sort_hoare;
mod quick_sort_lomuto;
mod radix_sort_lsd;
mod selection_sort;
mod shell_sort;

pub type Sort = fn(&mut [i64]);

pub fn lookup(id: &str) -> Option<Sort> {
    Some(match id {
        "bubble-sort" => bubble_sort::sort,
        "cocktail-shaker-sort" => cocktail_shaker_sort::sort,
        "gnome-sort" => gnome_sort::sort,
        "odd-even-sort" => odd_even_sort::sort,
        "selection-sort" => selection_sort::sort,
        "pancake-sort" => pancake_sort::sort,
        "cycle-sort" => cycle_sort::sort,
        "insertion-sort" => insertion_sort::sort,
        "binary-insertion-sort" => binary_insertion_sort::sort,
        "shell-sort" => shell_sort::sort,
        "comb-sort" => comb_sort::sort,
        "merge-sort" => merge_sort::sort,
        "merge-sort-bottom-up" => merge_sort_bottom_up::sort,
        "quick-sort-hoare" => quick_sort_hoare::sort,
        "quick-sort-lomuto" => quick_sort_lomuto::sort,
        "quick-sort-3way" => quick_sort_3way::sort,
        "intro-sort" => intro_sort::sort,
        "heap-sort" => heap_sort::sort,
        "counting-sort" => counting_sort::sort,
        "pigeonhole-sort" => pigeonhole_sort::sort,
        "radix-sort-lsd" => radix_sort_lsd::sort,
        "gravity-sort" => gravity_sort::sort,
        "builtin-sort" => builtin_sort::sort,
        _ => return None,
    })
}
