package sorts

// CombSort is bubble sort over a gap that shrinks by a factor of 1.3.
func CombSort(a []int64) {
	n := len(a)
	gap := n
	swapped := true
	for gap > 1 || swapped {
		gap = max(1, gap*10/13)
		swapped = false
		for i := 0; i+gap < n; i++ {
			if a[i] > a[i+gap] {
				a[i], a[i+gap] = a[i+gap], a[i]
				swapped = true
			}
		}
	}
}
