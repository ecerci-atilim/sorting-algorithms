def sort(a: list[int]) -> None:
    """Merges neighbouring runs of width 1, 2, 4, ... through one buffer."""
    n = len(a)
    buf = [0] * n
    width = 1
    while width < n:
        lo = 0
        while lo + width < n:
            mid = lo + width
            hi = min(lo + 2 * width, n)
            buf[lo:hi] = a[lo:hi]
            i, j = lo, mid
            for k in range(lo, hi):
                if j >= hi:
                    a[k] = buf[i]
                    i += 1
                elif i >= mid:
                    a[k] = buf[j]
                    j += 1
                elif buf[i] <= buf[j]:
                    a[k] = buf[i]
                    i += 1
                else:
                    a[k] = buf[j]
                    j += 1
            lo += 2 * width
        width *= 2
