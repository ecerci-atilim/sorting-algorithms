/// Comb sort: bubble sort over a gap that shrinks by a factor of 1.3.
pub fn sort(a: &mut [i64]) {
    let n = a.len();
    let mut gap = n;
    let mut swapped = true;
    while gap > 1 || swapped {
        gap = (gap * 10 / 13).max(1);
        swapped = false;
        for i in 0..n.saturating_sub(gap) {
            if a[i] > a[i + gap] {
                a.swap(i, i + gap);
                swapped = true;
            }
        }
    }
}
