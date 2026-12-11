/// Selection sort: swap the first minimum of a[i..n) into position i.
pub fn sort(a: &mut [i64]) {
    let n = a.len();
    for i in 0..n.saturating_sub(1) {
        let mut m = i;
        for j in i + 1..n {
            if a[j] < a[m] {
                m = j;
            }
        }
        if m != i {
            a.swap(i, m);
        }
    }
}
