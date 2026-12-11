//! Every algorithm sorts `a` in place, ascending.
//! Add a new algorithm: src/sorts/<algorithm_id>.rs, a `mod` line and a `lookup` arm here.

mod bubble_sort;
mod cocktail_shaker_sort;
mod comb_sort;
mod counting_sort;
mod cycle_sort;
mod gnome_sort;
mod gravity_sort;
mod heap_sort;
mod insertion_sort;
mod merge_sort;
mod pancake_sort;
mod pigeonhole_sort;
mod quick_sort_hoare;
mod radix_sort_lsd;
mod selection_sort;
mod shell_sort;

pub type Sort = fn(&mut [i64]);

pub fn lookup(id: &str) -> Option<Sort> {
    Some(match id {
        "bubble-sort" => bubble_sort::sort,
        "cocktail-shaker-sort" => cocktail_shaker_sort::sort,
        "gnome-sort" => gnome_sort::sort,
        "selection-sort" => selection_sort::sort,
        "pancake-sort" => pancake_sort::sort,
        "cycle-sort" => cycle_sort::sort,
        "insertion-sort" => insertion_sort::sort,
        "shell-sort" => shell_sort::sort,
        "comb-sort" => comb_sort::sort,
        "merge-sort" => merge_sort::sort,
        "quick-sort-hoare" => quick_sort_hoare::sort,
        "heap-sort" => heap_sort::sort,
        "counting-sort" => counting_sort::sort,
        "pigeonhole-sort" => pigeonhole_sort::sort,
        "radix-sort-lsd" => radix_sort_lsd::sort,
        "gravity-sort" => gravity_sort::sort,
        _ => return None,
    })
}
