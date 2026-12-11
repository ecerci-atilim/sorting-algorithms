package sorts

// siftDown moves a[i] down the max-heap a[:n] until both children are not larger.
func siftDown(a []int64, i, n int) {
	for {
		child := 2*i + 1
		if child >= n {
			return
		}
		if child+1 < n && a[child+1] > a[child] {
			child++
		}
		if a[child] <= a[i] {
			return
		}
		a[i], a[child] = a[child], a[i]
		i = child
	}
}

// HeapSort uses Floyd heap construction, then repeated root extraction.
func HeapSort(a []int64) {
	n := len(a)
	for i := n/2 - 1; i >= 0; i-- {
		siftDown(a, i, n)
	}
	for end := n - 1; end > 0; end-- {
		a[0], a[end] = a[end], a[0]
		siftDown(a, 0, end)
	}
}
