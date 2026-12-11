/// Hoare partition of a[lo..=hi] around the middle element's value.
fn partition(a: &mut [i64], lo: isize, hi: isize) -> isize {
    let pivot = a[(lo + (hi - lo) / 2) as usize];
    let (mut i, mut j) = (lo - 1, hi + 1);
    loop {
        loop {
            i += 1;
            if a[i as usize] >= pivot {
                break;
            }
        }
        loop {
            j -= 1;
            if a[j as usize] <= pivot {
                break;
            }
        }
        if i >= j {
            return j;
        }
        a.swap(i as usize, j as usize);
    }
}

/// Sorts a[lo..=hi]. Recurses into the smaller part only.
fn quick_sort(a: &mut [i64], mut lo: isize, mut hi: isize) {
    while lo < hi {
        let p = partition(a, lo, hi);
        if p - lo < hi - p {
            quick_sort(a, lo, p);
            lo = p + 1;
        } else {
            quick_sort(a, p + 1, hi);
            hi = p;
        }
    }
}

pub fn sort(a: &mut [i64]) {
    if a.len() > 1 {
        let hi = a.len() as isize - 1;
        quick_sort(a, 0, hi);
    }
}
