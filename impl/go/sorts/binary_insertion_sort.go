package sorts

// BinaryInsertionSort is insertion sort that finds each insertion point by binary search.
func BinaryInsertionSort(a []int64) {
	for i := 1; i < len(a); i++ {
		key := a[i]
		// First position in a[0..i) whose value is greater than key.
		lo, hi := 0, i
		for lo < hi {
			mid := lo + (hi-lo)/2
			if key < a[mid] {
				hi = mid
			} else {
				lo = mid + 1
			}
		}
		for j := i; j > lo; j-- {
			a[j] = a[j-1]
		}
		a[lo] = key
	}
}
