/// Ranges this size or smaller are left for the final insertion sort.
const SMALL: isize = 16;

/// heap-sort's sift-down on the heap a[base..base + size), heap index k at a[base + k].
fn sift_down(a: &mut [i64], base: usize, mut i: usize, size: usize) {
    loop {
        let mut child = 2 * i + 1;
        if child >= size {
            return;
        }
        if child + 1 < size && a[base + child + 1] > a[base + child] {
            child += 1;
        }
        if a[base + child] <= a[base + i] {
            return;
        }
        a.swap(base + i, base + child);
        i = child;
    }
}

/// heap-sort on a[lo..=hi].
fn heap_sort(a: &mut [i64], lo: usize, hi: usize) {
    let size = hi - lo + 1;
    for i in (0..size / 2).rev() {
        sift_down(a, lo, i, size);
    }
    for end in (1..size).rev() {
        a.swap(lo, lo + end);
        sift_down(a, lo, 0, end);
    }
}

/// Hoare partition of a[lo..=hi] around the value pivot, as in quick-sort-hoare.
fn partition(a: &mut [i64], lo: isize, hi: isize, pivot: i64) -> isize {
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

/// Quick sort of a[lo..=hi] with a median-of-three pivot until depth runs out,
/// then heap sort. Recurses into the smaller part only.
fn intro_loop(a: &mut [i64], mut lo: isize, mut hi: isize, mut depth: usize) {
    while hi - lo + 1 > SMALL {
        if depth == 0 {
            heap_sort(a, lo as usize, hi as usize);
            return;
        }
        depth -= 1;
        let mid = lo + (hi - lo) / 2;
        let (x, y, z) = (a[lo as usize], a[mid as usize], a[hi as usize]);
        let pivot = if x < y {
            if y < z {
                y
            } else if x < z {
                z
            } else {
                x
            }
        } else if x < z {
            x
        } else if y < z {
            z
        } else {
            y
        };
        let p = partition(a, lo, hi, pivot);
        if p - lo < hi - p {
            intro_loop(a, lo, p, depth);
            lo = p + 1;
        } else {
            intro_loop(a, p + 1, hi, depth);
            hi = p;
        }
    }
}

/// Intro sort: depth-limited quick sort, heap sort fallback, final insertion sort.
pub fn sort(a: &mut [i64]) {
    let n = a.len();
    if n < 2 {
        return;
    }
    let (mut lg, mut m) = (0, n);
    while m > 1 {
        m /= 2;
        lg += 1;
    }
    intro_loop(a, 0, n as isize - 1, 2 * lg);
    // The final pass is insertion-sort over the whole array.
    for i in 1..n {
        let key = a[i];
        let mut j = i;
        while j > 0 && a[j - 1] > key {
            a[j] = a[j - 1];
            j -= 1;
        }
        a[j] = key;
    }
}
