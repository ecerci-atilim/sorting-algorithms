/// Bubble sort with early exit; pass p scans a[0 .. n-1-p).
pub fn sort(a: &mut [i64]) {
    let n = a.len();
    for p in 0..n.saturating_sub(1) {
        let mut swapped = false;
        for j in 0..n - 1 - p {
            if a[j] > a[j + 1] {
                a.swap(j, j + 1);
                swapped = true;
            }
        }
        if !swapped {
            break;
        }
    }
}
