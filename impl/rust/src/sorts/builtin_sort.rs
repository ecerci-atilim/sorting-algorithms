/// Rust's own slice::sort_unstable (ipnsort since Rust 1.81, pdqsort before).
pub fn sort(a: &mut [i64]) {
    a.sort_unstable();
}
