SMALL = 16  # ranges this size or smaller are left for the final insertion sort


def sift_down(a: list[int], base: int, i: int, size: int) -> None:
    """heap-sort's sift-down on the heap a[base..base+size)."""
    while True:
        child = 2 * i + 1
        if child >= size:
            return
        if child + 1 < size and a[base + child + 1] > a[base + child]:
            child += 1
        if a[base + child] <= a[base + i]:
            return
        a[base + i], a[base + child] = a[base + child], a[base + i]
        i = child


def heap_sort(a: list[int], lo: int, hi: int) -> None:
    size = hi - lo + 1
    for i in range(size // 2 - 1, -1, -1):
        sift_down(a, lo, i, size)
    for end in range(size - 1, 0, -1):
        a[lo], a[lo + end] = a[lo + end], a[lo]
        sift_down(a, lo, 0, end)


def partition(a: list[int], lo: int, hi: int, pivot: int) -> int:
    """Hoare partition of a[lo..hi] around the value pivot, as in quick-sort-hoare."""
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


def loop(a: list[int], lo: int, hi: int, depth: int) -> None:
    while hi - lo + 1 > SMALL:
        if depth == 0:
            heap_sort(a, lo, hi)
            return
        depth -= 1
        mid = lo + (hi - lo) // 2
        x, y, z = a[lo], a[mid], a[hi]
        if x < y:
            pivot = y if y < z else (z if x < z else x)
        else:
            pivot = x if x < z else (z if y < z else y)
        p = partition(a, lo, hi, pivot)
        if p - lo < hi - p:
            loop(a, lo, p, depth)
            lo = p + 1
        else:
            loop(a, p + 1, hi, depth)
            hi = p


def sort(a: list[int]) -> None:
    n = len(a)
    if n < 2:
        return
    lg, m = 0, n
    while m > 1:
        m //= 2
        lg += 1
    loop(a, 0, n - 1, 2 * lg)
    for i in range(1, n):  # insertion-sort
        key = a[i]
        j = i
        while j > 0 and a[j - 1] > key:
            a[j] = a[j - 1]
            j -= 1
        a[j] = key
