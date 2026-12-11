/// Cocktail shaker sort: bubble passes alternating forward and backward.
pub fn sort(a: &mut [i64]) {
    if a.len() < 2 {
        return;
    }
    let (mut lo, mut hi) = (0, a.len() - 1);
    while lo < hi {
        let mut swapped = false;
        for j in lo..hi {
            if a[j] > a[j + 1] {
                a.swap(j, j + 1);
                swapped = true;
            }
        }
        hi -= 1;
        if !swapped {
            break;
        }
        swapped = false;
        for j in (lo..hi).rev() {
            if a[j] > a[j + 1] {
                a.swap(j, j + 1);
                swapped = true;
            }
        }
        lo += 1;
        if !swapped {
            break;
        }
    }
}
