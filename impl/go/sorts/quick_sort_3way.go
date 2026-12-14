package sorts

// threeWaySortRange sorts a[lo..hi] (inclusive) with Dijkstra's three-way
// partition around the middle element's value, recursing into the smaller
// outer part only.
func threeWaySortRange(a []int64, lo, hi int) {
	for lo < hi {
		pivot := a[lo+(hi-lo)/2]
		lt, i, gt := lo, lo, hi
		for i <= gt {
			x := a[i]
			if x < pivot {
				if lt != i {
					a[lt], a[i] = a[i], a[lt]
				}
				lt++
				i++
			} else if x > pivot {
				if i != gt {
					a[i], a[gt] = a[gt], a[i]
				}
				gt--
			} else {
				i++
			}
		}
		// a[lo..lt) < pivot, a[lt..gt] == pivot, a(gt..hi] > pivot
		if lt-lo < hi-gt {
			threeWaySortRange(a, lo, lt-1)
			lo = gt + 1
		} else {
			threeWaySortRange(a, gt+1, hi)
			hi = lt - 1
		}
	}
}

// QuickSort3Way is quick sort with a three-way (Dutch national flag) partition.
func QuickSort3Way(a []int64) {
	threeWaySortRange(a, 0, len(a)-1)
}
