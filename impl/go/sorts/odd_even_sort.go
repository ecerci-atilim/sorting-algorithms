package sorts

// OddEvenSort runs rounds of an odd phase (pairs at 1, 3, ...) and an even
// phase (0, 2, ...), until a round makes no swap.
func OddEvenSort(a []int64) {
	n := len(a)
	swapped := true
	for swapped {
		swapped = false
		for start := 1; start >= 0; start-- {
			for i := start; i+1 < n; i += 2 {
				if a[i] > a[i+1] {
					a[i], a[i+1] = a[i+1], a[i]
					swapped = true
				}
			}
		}
	}
}
