package sorts

// lomutoPartition partitions a[lo..hi] around the middle element, moved to
// a[hi] first. It returns the pivot's final index.
func lomutoPartition(a []int64, lo, hi int) int {
	m := lo + (hi-lo)/2
	a[m], a[hi] = a[hi], a[m]
	pivot := a[hi]
	i := lo
	for j := lo; j < hi; j++ {
		if a[j] < pivot {
			if i != j {
				a[i], a[j] = a[j], a[i]
			}
			i++
		}
	}
	if i != hi {
		a[i], a[hi] = a[hi], a[i]
	}
	return i
}

// lomutoSortRange sorts a[lo..hi] (inclusive), recursing into the smaller part only.
func lomutoSortRange(a []int64, lo, hi int) {
	for lo < hi {
		p := lomutoPartition(a, lo, hi)
		if p-lo < hi-p {
			lomutoSortRange(a, lo, p-1)
			lo = p + 1
		} else {
			lomutoSortRange(a, p+1, hi)
			hi = p - 1
		}
	}
}

// QuickSortLomuto is quick sort with Lomuto partitioning and a middle pivot.
func QuickSortLomuto(a []int64) {
	lomutoSortRange(a, 0, len(a)-1)
}
