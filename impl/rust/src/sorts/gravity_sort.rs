/// Gravity (bead) sort: drop the beads rod by rod, top rod first, toward the end.
pub fn sort(a: &mut [i64]) {
    let n = a.len();
    if n < 2 {
        return;
    }
    let lo = *a.iter().min().unwrap();
    let hi = *a.iter().max().unwrap();
    let keys: Vec<i64> = a.iter().map(|&x| x - lo).collect();
    let mut cnt = vec![0usize; (hi - lo) as usize + 1]; // cnt[v] = keys equal to v
    for &k in &keys {
        cnt[k as usize] += 1;
    }
    // a[i] stays lo + the number of beads in row i.
    let mut c = 0; // beads on rod t = keys > t
    for t in (0..hi - lo).rev() {
        c += cnt[(t + 1) as usize];
        let first = n - c;
        for i in 0..n {
            let loses = keys[i] > t;
            let gains = i >= first;
            if loses != gains {
                a[i] += if gains { 1 } else { -1 };
            }
        }
    }
}
