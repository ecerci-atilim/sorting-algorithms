/// Sorts a[lo..=hi] with Dijkstra's three-way partition around the middle
/// element's value. Recurses into the smaller outer part only.
fn quick_sort(a: &mut [i64], mut lo: isize, mut hi: isize) {
    while lo < hi {
        let pivot = a[(lo + (hi - lo) / 2) as usize];
        let (mut lt, mut i, mut gt) = (lo, lo, hi);
        while i <= gt {
            let x = a[i as usize];
            if x < pivot {
                if lt != i {
                    a.swap(lt as usize, i as usize);
                }
                lt += 1;
                i += 1;
            } else if x > pivot {
                if i != gt {
                    a.swap(i as usize, gt as usize);
                }
                gt -= 1;
            } else {
                i += 1;
            }
        }
        // a[lo..lt) < pivot, a[lt..=gt] == pivot, a(gt..=hi] > pivot
        if lt - lo < hi - gt {
            quick_sort(a, lo, lt - 1);
            lo = gt + 1;
        } else {
            quick_sort(a, gt + 1, hi);
            hi = lt - 1;
        }
    }
}

pub fn sort(a: &mut [i64]) {
    if a.len() > 1 {
        let hi = a.len() as isize - 1;
        quick_sort(a, 0, hi);
    }
}
