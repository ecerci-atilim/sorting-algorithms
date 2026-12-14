def partition(a: list[int], lo: int, hi: int) -> int:
    """Lomuto partition of a[lo..hi] around the middle element, moved to a[hi]
    first. Returns the pivot's final index."""
    m = lo + (hi - lo) // 2
    a[m], a[hi] = a[hi], a[m]
    pivot = a[hi]
    i = lo
    for j in range(lo, hi):
        if a[j] < pivot:
            if i != j:
                a[i], a[j] = a[j], a[i]
            i += 1
    if i != hi:
        a[i], a[hi] = a[hi], a[i]
    return i


def quick_sort(a: list[int], lo: int, hi: int) -> None:
    """Sorts a[lo..hi] (inclusive). Recurses into the smaller part only."""
    while lo < hi:
        p = partition(a, lo, hi)
        if p - lo < hi - p:
            quick_sort(a, lo, p - 1)
            lo = p + 1
        else:
            quick_sort(a, p + 1, hi)
            hi = p - 1


def sort(a: list[int]) -> None:
    quick_sort(a, 0, len(a) - 1)
