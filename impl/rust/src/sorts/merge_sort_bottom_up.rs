/// Bottom-up merge sort: merges neighbouring runs of width 1, 2, 4, ...
/// through one auxiliary buffer allocated once.
pub fn sort(a: &mut [i64]) {
    let n = a.len();
    if n < 2 {
        return;
    }
    let mut buf = vec![0; n];
    let mut width = 1;
    while width < n {
        let mut lo = 0;
        while lo + width < n {
            let mid = lo + width;
            let hi = (lo + 2 * width).min(n);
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
            lo += 2 * width;
        }
        width *= 2;
    }
}
