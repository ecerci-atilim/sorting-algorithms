/// Gnome sort: step forward while the pair is in order, otherwise swap and step back.
pub fn sort(a: &mut [i64]) {
    let n = a.len();
    let mut i = 0;
    while i < n {
        if i == 0 || a[i - 1] <= a[i] {
            i += 1;
        } else {
            a.swap(i - 1, i);
            i -= 1;
        }
    }
}
