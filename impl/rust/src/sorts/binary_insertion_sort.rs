/// Insertion sort that finds each insertion point by binary search.
pub fn sort(a: &mut [i64]) {
    for i in 1..a.len() {
        let key = a[i];
        // First position in a[0..i) whose value is greater than key.
        let (mut lo, mut hi) = (0, i);
        while lo < hi {
            let mid = lo + (hi - lo) / 2;
            if key < a[mid] {
                hi = mid;
            } else {
                lo = mid + 1;
            }
        }
        for j in (lo + 1..=i).rev() {
            a[j] = a[j - 1];
        }
        a[lo] = key;
    }
}
