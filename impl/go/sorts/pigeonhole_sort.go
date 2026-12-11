package sorts

// PigeonholeSort keeps one list per possible value and empties them back in key order.
func PigeonholeSort(a []int64) {
	n := len(a)
	if n < 2 {
		return
	}
	lo, hi := a[0], a[0]
	for _, x := range a[1:] {
		lo = min(lo, x)
		hi = max(hi, x)
	}
	holes := make([][]int64, hi-lo+1)
	for _, x := range a {
		holes[x-lo] = append(holes[x-lo], x)
	}
	k := 0
	for _, hole := range holes {
		for _, x := range hole {
			a[k] = x
			k++
		}
	}
}
