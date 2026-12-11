package sorts

// GravitySort is bead sort: drop the beads rod by rod, top rod first, toward the end.
func GravitySort(a []int64) {
	n := len(a)
	if n < 2 {
		return
	}
	lo, hi := a[0], a[0]
	for _, x := range a[1:] {
		lo = min(lo, x)
		hi = max(hi, x)
	}
	keys := make([]int64, n)
	cnt := make([]int, hi-lo+1) // cnt[v] = number of keys equal to v
	for i, x := range a {
		keys[i] = x - lo
		cnt[keys[i]]++
	}
	// a[i] stays lo + the number of beads in row i.
	c := 0 // beads on rod t = keys > t
	for t := hi - lo - 1; t >= 0; t-- {
		c += cnt[t+1]
		first := n - c
		for i := 0; i < n; i++ {
			loses := keys[i] > t
			gains := i >= first
			if loses != gains {
				if gains {
					a[i]++
				} else {
					a[i]--
				}
			}
		}
	}
}
