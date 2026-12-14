package sorts

// introSmall: ranges this size or smaller are left for the final insertion sort.
const introSmall = 16

// introSiftDown is heap-sort's sift-down on the heap a[base:base+size],
// heap index k at a[base+k].
func introSiftDown(a []int64, base, i, size int) {
	for {
		child := 2*i + 1
		if child >= size {
			return
		}
		if child+1 < size && a[base+child+1] > a[base+child] {
			child++
		}
		if a[base+child] <= a[base+i] {
			return
		}
		a[base+i], a[base+child] = a[base+child], a[base+i]
		i = child
	}
}

// introHeapSort is heap-sort on a[lo..hi] (inclusive).
func introHeapSort(a []int64, lo, hi int) {
	size := hi - lo + 1
	for i := size/2 - 1; i >= 0; i-- {
		introSiftDown(a, lo, i, size)
	}
	for end := size - 1; end > 0; end-- {
		a[lo], a[lo+end] = a[lo+end], a[lo]
		introSiftDown(a, lo, 0, end)
	}
}

// introPartition is the Hoare partition of a[lo..hi] around the value pivot,
// as in quick-sort-hoare.
func introPartition(a []int64, lo, hi int, pivot int64) int {
	i, j := lo-1, hi+1
	for {
		i++
		for a[i] < pivot {
			i++
		}
		j--
		for a[j] > pivot {
			j--
		}
		if i >= j {
			return j
		}
		a[i], a[j] = a[j], a[i]
	}
}

// introLoop quick-sorts a[lo..hi] (inclusive) with a median-of-three pivot
// until depth runs out, then heap-sorts it. It recurses into the smaller part only.
func introLoop(a []int64, lo, hi, depth int) {
	for hi-lo+1 > introSmall {
		if depth == 0 {
			introHeapSort(a, lo, hi)
			return
		}
		depth--
		mid := lo + (hi-lo)/2
		x, y, z := a[lo], a[mid], a[hi]
		var pivot int64
		if x < y {
			if y < z {
				pivot = y
			} else if x < z {
				pivot = z
			} else {
				pivot = x
			}
		} else if x < z {
			pivot = x
		} else if y < z {
			pivot = z
		} else {
			pivot = y
		}
		p := introPartition(a, lo, hi, pivot)
		if p-lo < hi-p {
			introLoop(a, lo, p, depth)
			lo = p + 1
		} else {
			introLoop(a, p+1, hi, depth)
			hi = p
		}
	}
}

// IntroSort is depth-limited quick sort with a heap sort fallback and a final insertion sort.
func IntroSort(a []int64) {
	n := len(a)
	if n < 2 {
		return
	}
	lg := 0
	for m := n; m > 1; m /= 2 {
		lg++
	}
	introLoop(a, 0, n-1, 2*lg)
	// The final pass is insertion-sort over the whole array.
	for i := 1; i < n; i++ {
		key := a[i]
		j := i - 1
		for j >= 0 && a[j] > key {
			a[j+1] = a[j]
			j--
		}
		a[j+1] = key
	}
}
