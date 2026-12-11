def sift_down(a: list[int], i: int, n: int) -> None:
    """Move a[i] down the max-heap a[0:n] until both children are not larger."""
    while True:
        child = 2 * i + 1
        if child >= n:
            return
        if child + 1 < n and a[child + 1] > a[child]:
            child += 1
        if a[child] <= a[i]:
            return
        a[i], a[child] = a[child], a[i]
        i = child


def sort(a: list[int]) -> None:
    """Heap sort: Floyd heap construction, then repeated root extraction."""
    n = len(a)
    for i in range(n // 2 - 1, -1, -1):
        sift_down(a, i, n)
    for end in range(n - 1, 0, -1):
        a[0], a[end] = a[end], a[0]
        sift_down(a, 0, end)
