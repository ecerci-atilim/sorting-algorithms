package sorts

// CocktailShakerSort is bubble sort with passes alternating forward and backward.
func CocktailShakerSort(a []int64) {
	lo, hi := 0, len(a)-1
	for lo < hi {
		swapped := false
		for j := lo; j < hi; j++ {
			if a[j] > a[j+1] {
				a[j], a[j+1] = a[j+1], a[j]
				swapped = true
			}
		}
		hi--
		if !swapped {
			break
		}
		swapped = false
		for j := hi - 1; j >= lo; j-- {
			if a[j] > a[j+1] {
				a[j], a[j+1] = a[j+1], a[j]
				swapped = true
			}
		}
		lo++
		if !swapped {
			break
		}
	}
}
