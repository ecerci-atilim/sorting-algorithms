/// Insertion sort that shifts larger elements right instead of swapping.
pub fn sort(a: &mut [i64]) {
    for i in 1..a.len() {
        let key = a[i];
        let mut j = i; // j is the gap; a[j - 1] is the element left of it
        while j > 0 && a[j - 1] > key {
            a[j] = a[j - 1];
            j -= 1;
        }
        a[j] = key;
    }
}
