def partition(a: list[int], lo: int, hi: int) -> int:
    """Hoare partition of a[lo..hi] around the middle element's value."""
    pivot = a[lo + (hi - lo) // 2]
    i, j = lo - 1, hi + 1
    while True:
        i += 1
        while a[i] < pivot:
            i += 1
        j -= 1
        while a[j] > pivot:
            j -= 1
        if i >= j:
            return j
        a[i], a[j] = a[j], a[i]


def quick_sort(a: list[int], lo: int, hi: int) -> None:
    """Sorts a[lo..hi] (inclusive). Recurses into the smaller part only."""
    while lo < hi:
        p = partition(a, lo, hi)
        if p - lo < hi - p:
            quick_sort(a, lo, p)
            lo = p + 1
        else:
            quick_sort(a, p + 1, hi)
            hi = p


def sort(a: list[int]) -> None:
    quick_sort(a, 0, len(a) - 1)
