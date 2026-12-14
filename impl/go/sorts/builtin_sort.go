package sorts

import "slices"

// BuiltinSort is Go's own slices.Sort (pattern-defeating quick sort).
func BuiltinSort(a []int64) {
	slices.Sort(a)
}
