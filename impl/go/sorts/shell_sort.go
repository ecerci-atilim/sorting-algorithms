package sorts

// ShellSort uses Knuth's gap sequence 1, 4, 13, 40, ...
func ShellSort(a []int64) {
	n := len(a)
	h := 1
	for h < n/3 {
		h = 3*h + 1
	}
	for ; h >= 1; h /= 3 {
		for i := h; i < n; i++ {
			key := a[i]
			j := i
			for j >= h && a[j-h] > key {
				a[j] = a[j-h]
				j -= h
			}
			a[j] = key
		}
	}
}
