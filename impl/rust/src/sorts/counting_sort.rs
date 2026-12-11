/// Stable counting sort over the value range [min, max].
pub fn sort(a: &mut [i64]) {
    let n = a.len();
    if n < 2 {
        return;
    }
    let lo = *a.iter().min().unwrap();
    let hi = *a.iter().max().unwrap();
    let mut count = vec![0usize; (hi - lo) as usize + 1];
    for &x in a.iter() {
        count[(x - lo) as usize] += 1;
    }
    for v in 1..count.len() {
        count[v] += count[v - 1]; // end position of value v
    }
    let mut out = vec![0i64; n];
    for &x in a.iter().rev() {
        let c = &mut count[(x - lo) as usize];
        *c -= 1;
        out[*c] = x;
    }
    a.copy_from_slice(&out);
}
