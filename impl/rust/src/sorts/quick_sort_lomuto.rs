/// Lomuto partition of a[lo..=hi] around the middle element, moved to a[hi]
/// first. Returns the pivot's final index.
fn partition(a: &mut [i64], lo: isize, hi: isize) -> isize {
    let m = lo + (hi - lo) / 2;
    a.swap(m as usize, hi as usize);
    let pivot = a[hi as usize];
    let mut i = lo;
    for j in lo..hi {
        if a[j as usize] < pivot {
            if i != j {
                a.swap(i as usize, j as usize);
            }
            i += 1;
        }
    }
    if i != hi {
        a.swap(i as usize, hi as usize);
    }
    i
}

/// Sorts a[lo..=hi]. Recurses into the smaller part only.
fn quick_sort(a: &mut [i64], mut lo: isize, mut hi: isize) {
    while lo < hi {
        let p = partition(a, lo, hi);
        if p - lo < hi - p {
            quick_sort(a, lo, p - 1);
            lo = p + 1;
        } else {
            quick_sort(a, p + 1, hi);
            hi = p - 1;
        }
    }
}

pub fn sort(a: &mut [i64]) {
    if a.len() > 1 {
        let hi = a.len() as isize - 1;
        quick_sort(a, 0, hi);
    }
}
