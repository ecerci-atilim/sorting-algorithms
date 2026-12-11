package sorts

// GnomeSort steps forward while the pair is in order, otherwise swaps and steps back.
func GnomeSort(a []int64) {
	n := len(a)
	i := 0
	for i < n {
		if i == 0 || a[i-1] <= a[i] {
			i++
		} else {
			a[i-1], a[i] = a[i], a[i-1]
			i--
		}
	}
}
