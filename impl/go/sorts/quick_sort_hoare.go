package sorts

// hoarePartition partitions a[lo..hi] around the middle element's value.
func hoarePartition(a []int64, lo, hi int) int {
	pivot := a[lo+(hi-lo)/2]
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

// quickSortRange sorts a[lo..hi] (inclusive), recursing into the smaller part only.
func quickSortRange(a []int64, lo, hi int) {
	for lo < hi {
		p := hoarePartition(a, lo, hi)
		if p-lo < hi-p {
			quickSortRange(a, lo, p)
			lo = p + 1
		} else {
			quickSortRange(a, p+1, hi)
			hi = p
		}
	}
}

// QuickSortHoare is quick sort with Hoare partitioning and a middle pivot.
func QuickSortHoare(a []int64) {
	quickSortRange(a, 0, len(a)-1)
}
