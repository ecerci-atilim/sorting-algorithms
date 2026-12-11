/// Final position of item: start plus the number of smaller values after start.
fn place(a: &[i64], start: usize, item: i64) -> usize {
    let mut pos = start;
    for &x in &a[start + 1..] {
        if x < item {
            pos += 1;
        }
    }
    pos
}

/// Cycle sort: follow each permutation cycle, writing every value straight into place.
pub fn sort(a: &mut [i64]) {
    for start in 0..a.len().saturating_sub(1) {
        let mut item = a[start];
        let mut pos = place(a, start, item);
        if pos == start {
            continue;
        }
        while item == a[pos] {
            pos += 1;
        }
        std::mem::swap(&mut item, &mut a[pos]);
        while pos != start {
            pos = place(a, start, item);
            while item == a[pos] {
                pos += 1;
            }
            std::mem::swap(&mut item, &mut a[pos]);
        }
    }
}
