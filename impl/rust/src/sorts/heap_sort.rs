/// Move a[i] down the max-heap a[0..n) until both children are not larger.
fn sift_down(a: &mut [i64], mut i: usize, n: usize) {
    loop {
        let mut child = 2 * i + 1;
        if child >= n {
            return;
        }
        if child + 1 < n && a[child + 1] > a[child] {
            child += 1;
        }
        if a[child] <= a[i] {
            return;
        }
        a.swap(i, child);
        i = child;
    }
}

/// Heap sort: Floyd heap construction, then repeated root extraction.
pub fn sort(a: &mut [i64]) {
    let n = a.len();
    for i in (0..n / 2).rev() {
        sift_down(a, i, n);
    }
    for end in (1..n).rev() {
        a.swap(0, end);
        sift_down(a, 0, end);
    }
}
