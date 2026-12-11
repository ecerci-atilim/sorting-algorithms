package sorts

// mergeSortRange sorts a[lo:hi] using buf as scratch space.
func mergeSortRange(a, buf []int64, lo, hi int) {
	if hi-lo < 2 {
		return
	}
	mid := lo + (hi-lo)/2
	mergeSortRange(a, buf, lo, mid)
	mergeSortRange(a, buf, mid, hi)
	copy(buf[lo:hi], a[lo:hi])
	i, j := lo, mid
	for k := lo; k < hi; k++ {
		if j >= hi || (i < mid && buf[i] <= buf[j]) {
			a[k] = buf[i]
			i++
		} else {
			a[k] = buf[j]
			j++
		}
	}
}

// MergeSort is a top-down merge sort with one auxiliary buffer allocated once.
func MergeSort(a []int64) {
	if len(a) < 2 {
		return
	}
	buf := make([]int64, len(a))
	mergeSortRange(a, buf, 0, len(a))
}
