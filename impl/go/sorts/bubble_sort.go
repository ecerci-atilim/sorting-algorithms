package sorts

// BubbleSort sorts with early exit; pass p scans a[0 .. n-1-p).
func BubbleSort(a []int64) {
	n := len(a)
	for p := 0; p < n-1; p++ {
		swapped := false
		for j := 0; j < n-1-p; j++ {
			if a[j] > a[j+1] {
				a[j], a[j+1] = a[j+1], a[j]
				swapped = true
			}
		}
		if !swapped {
			break
		}
	}
}
