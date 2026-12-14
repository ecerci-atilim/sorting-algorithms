def quick_sort(a: list[int], lo: int, hi: int) -> None:
    """Sorts a[lo..hi] (inclusive) with Dijkstra's three-way partition.
    Recurses into the smaller outer part only."""
    while lo < hi:
        pivot = a[lo + (hi - lo) // 2]
        lt, i, gt = lo, lo, hi
        while i <= gt:
            x = a[i]
            if x < pivot:
                if lt != i:
                    a[lt], a[i] = a[i], a[lt]
                lt += 1
                i += 1
            elif x > pivot:
                if i != gt:
                    a[i], a[gt] = a[gt], a[i]
                gt -= 1
            else:
                i += 1
        # a[lo..lt) < pivot, a[lt..gt] == pivot, a(gt..hi] > pivot
        if lt - lo < hi - gt:
            quick_sort(a, lo, lt - 1)
            lo = gt + 1
        else:
            quick_sort(a, gt + 1, hi)
            hi = lt - 1


def sort(a: list[int]) -> None:
    quick_sort(a, 0, len(a) - 1)
