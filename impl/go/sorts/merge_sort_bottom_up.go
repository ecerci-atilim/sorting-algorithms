package sorts

// MergeSortBottomUp merges neighbouring runs of width 1, 2, 4, ... through
// one auxiliary buffer allocated once.
func MergeSortBottomUp(a []int64) {
	n := len(a)
	if n < 2 {
		return
	}
	buf := make([]int64, n)
	for width := 1; width < n; width *= 2 {
		for lo := 0; lo+width < n; lo += 2 * width {
			mid := lo + width
			hi := min(lo+2*width, n)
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
	}
}
