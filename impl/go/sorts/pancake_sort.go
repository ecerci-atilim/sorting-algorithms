package sorts

// pancakeFlip reverses a[0..k] (inclusive), the only way pancake sort changes the array.
func pancakeFlip(a []int64, k int) {
	for i, j := 0, k; i < j; i, j = i+1, j-1 {
		a[i], a[j] = a[j], a[i]
	}
}

// PancakeSort flips the largest unsorted value to the top, then down into place.
func PancakeSort(a []int64) {
	for size := len(a); size > 1; size-- {
		m := 0
		for i := 1; i < size; i++ {
			if a[i] > a[m] {
				m = i
			}
		}
		if m != size-1 {
			if m != 0 {
				pancakeFlip(a, m)
			}
			pancakeFlip(a, size-1)
		}
	}
}
