/// LSD radix sort, base 10, on keys x - min (so negatives work).
pub fn sort(a: &mut [i64]) {
    let n = a.len();
    if n < 2 {
        return;
    }
    let lo = *a.iter().min().unwrap();
    let hi = *a.iter().max().unwrap();
    let span = (hi - lo) as u64;
    let digit = |x: i64, exp: u64| ((x - lo) as u64 / exp % 10) as usize;
    let mut out = vec![0i64; n];
    let mut exp: u64 = 1;
    while span / exp > 0 {
        let mut count = [0usize; 10];
        for &x in a.iter() {
            count[digit(x, exp)] += 1;
        }
        for d in 1..10 {
            count[d] += count[d - 1];
        }
        for &x in a.iter().rev() {
            let d = digit(x, exp);
            count[d] -= 1;
            out[count[d]] = x;
        }
        a.copy_from_slice(&out);
        exp *= 10;
    }
}
