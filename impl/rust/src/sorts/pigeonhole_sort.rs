/// Pigeonhole sort: one list per possible value, emptied back in key order.
pub fn sort(a: &mut [i64]) {
    if a.len() < 2 {
        return;
    }
    let lo = *a.iter().min().unwrap();
    let hi = *a.iter().max().unwrap();
    let mut holes: Vec<Vec<i64>> = vec![Vec::new(); (hi - lo) as usize + 1];
    for &x in a.iter() {
        holes[(x - lo) as usize].push(x);
    }
    let mut k = 0;
    for hole in &holes {
        for &x in hole {
            a[k] = x;
            k += 1;
        }
    }
}
