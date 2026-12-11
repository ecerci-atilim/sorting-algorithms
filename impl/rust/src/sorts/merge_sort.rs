/// Sorts a[lo..hi) using buf as scratch space.
fn merge_sort(a: &mut [i64], buf: &mut [i64], lo: usize, hi: usize) {
    if hi - lo < 2 {
        return;
    }
    let mid = lo + (hi - lo) / 2;
    merge_sort(a, buf, lo, mid);
    merge_sort(a, buf, mid, hi);
    buf[lo..hi].copy_from_slice(&a[lo..hi]);
    let (mut i, mut j) = (lo, mid);
    for k in lo..hi {
        if j >= hi || (i < mid && buf[i] <= buf[j]) {
            a[k] = buf[i];
            i += 1;
        } else {
            a[k] = buf[j];
            j += 1;
        }
    }
}

/// Top-down merge sort with one auxiliary buffer allocated once.
pub fn sort(a: &mut [i64]) {
    let n = a.len();
    if n < 2 {
        return;
    }
    let mut buf = vec![0; n];
    merge_sort(a, &mut buf, 0, n);
}
