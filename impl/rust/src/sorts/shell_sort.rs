/// Shell sort with Knuth's gap sequence 1, 4, 13, 40, ...
pub fn sort(a: &mut [i64]) {
    let n = a.len();
    let mut h = 1;
    while h < n / 3 {
        h = 3 * h + 1;
    }
    while h >= 1 {
        for i in h..n {
            let key = a[i];
            let mut j = i;
            while j >= h && a[j - h] > key {
                a[j] = a[j - h];
                j -= h;
            }
            a[j] = key;
        }
        h /= 3;
    }
}
