def sort(a: list[int]) -> None:
    """Top-down merge sort with one auxiliary buffer allocated once."""
    buf = [0] * len(a)

    def merge_sort(lo: int, hi: int) -> None:  # sorts a[lo:hi]
        if hi - lo < 2:
            return
        mid = lo + (hi - lo) // 2
        merge_sort(lo, mid)
        merge_sort(mid, hi)
        buf[lo:hi] = a[lo:hi]
        i, j = lo, mid
        for k in range(lo, hi):
            if j >= hi or (i < mid and buf[i] <= buf[j]):
                a[k] = buf[i]
                i += 1
            else:
                a[k] = buf[j]
                j += 1

    merge_sort(0, len(a))
