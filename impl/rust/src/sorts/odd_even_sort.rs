/// Rounds of an odd phase (pairs at 1, 3, ...) and an even phase (0, 2, ...),
/// until a round makes no swap.
pub fn sort(a: &mut [i64]) {
    let n = a.len();
    let mut swapped = true;
    while swapped {
        swapped = false;
        for start in [1, 0] {
            let mut i = start;
            while i + 1 < n {
                if a[i] > a[i + 1] {
                    a.swap(i, i + 1);
                    swapped = true;
                }
                i += 2;
            }
        }
    }
}
