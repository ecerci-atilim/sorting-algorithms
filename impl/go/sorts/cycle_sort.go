package sorts

// cyclePlace is the final position of item: start plus the number of smaller values after start.
func cyclePlace(a []int64, start int, item int64) int {
	pos := start
	for _, x := range a[start+1:] {
		if x < item {
			pos++
		}
	}
	return pos
}

// CycleSort follows each permutation cycle, writing every value straight into place.
func CycleSort(a []int64) {
	for start := 0; start < len(a)-1; start++ {
		item := a[start]
		pos := cyclePlace(a, start, item)
		if pos == start {
			continue
		}
		for item == a[pos] {
			pos++
		}
		a[pos], item = item, a[pos]
		for pos != start {
			pos = cyclePlace(a, start, item)
			for item == a[pos] {
				pos++
			}
			a[pos], item = item, a[pos]
		}
	}
}
