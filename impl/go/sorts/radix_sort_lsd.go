package sorts

// RadixSortLSD is an LSD radix sort, base 10, on keys x - min (so negatives work).
func RadixSortLSD(a []int64) {
	n := len(a)
	if n < 2 {
		return
	}
	lo, hi := a[0], a[0]
	for _, x := range a[1:] {
		lo = min(lo, x)
		hi = max(hi, x)
	}
	span := uint64(hi - lo)
	out := make([]int64, n)
	for exp := uint64(1); span/exp > 0; exp *= 10 {
		var count [10]int
		for _, x := range a {
			count[uint64(x-lo)/exp%10]++
		}
		for d := 1; d < 10; d++ {
			count[d] += count[d-1]
		}
		for i := n - 1; i >= 0; i-- {
			d := uint64(a[i]-lo) / exp % 10
			count[d]--
			out[count[d]] = a[i]
		}
		copy(a, out)
	}
}
