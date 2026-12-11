/// Reverse a[0..=k], the only way pancake sort changes the array.
fn flip(a: &mut [i64], k: usize) {
    let (mut i, mut j) = (0, k);
    while i < j {
        a.swap(i, j);
        i += 1;
        j -= 1;
    }
}

/// Pancake sort: flip the largest unsorted value to the top, then down into place.
pub fn sort(a: &mut [i64]) {
    for size in (2..=a.len()).rev() {
        let mut m = 0;
        for i in 1..size {
            if a[i] > a[m] {
                m = i;
            }
        }
        if m != size - 1 {
            if m != 0 {
                flip(a, m);
            }
            flip(a, size - 1);
        }
    }
}
