package sorts

// CountingSort is a stable counting sort over the value range [min, max].
func CountingSort(a []int64) {
	n := len(a)
	if n < 2 {
		return
	}
	lo, hi := a[0], a[0]
	for _, x := range a[1:] {
		lo = min(lo, x)
		hi = max(hi, x)
	}
	count := make([]int, hi-lo+1)
	for _, x := range a {
		count[x-lo]++
	}
	for v := 1; v < len(count); v++ {
		count[v] += count[v-1] // end position of value v
	}
	out := make([]int64, n)
	for i := n - 1; i >= 0; i-- {
		count[a[i]-lo]--
		out[count[a[i]-lo]] = a[i]
	}
	copy(a, out)
}
