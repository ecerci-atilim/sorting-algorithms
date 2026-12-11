package sorts

// SelectionSort swaps the first minimum of a[i:] into position i.
func SelectionSort(a []int64) {
	n := len(a)
	for i := 0; i < n-1; i++ {
		m := i
		for j := i + 1; j < n; j++ {
			if a[j] < a[m] {
				m = j
			}
		}
		if m != i {
			a[i], a[m] = a[m], a[i]
		}
	}
}
