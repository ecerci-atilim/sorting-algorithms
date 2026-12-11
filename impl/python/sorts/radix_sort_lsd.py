def sort(a: list[int]) -> None:
    """LSD radix sort, base 10, on keys x - min (so negatives work)."""
    n = len(a)
    if n < 2:
        return
    lo, hi = min(a), max(a)
    span = hi - lo
    out = [0] * n
    exp = 1
    while span // exp > 0:
        count = [0] * 10
        for x in a:
            count[(x - lo) // exp % 10] += 1
        for d in range(1, 10):
            count[d] += count[d - 1]
        for i in range(n - 1, -1, -1):
            x = a[i]
            d = (x - lo) // exp % 10
            count[d] -= 1
            out[count[d]] = x
        a[:] = out
        exp *= 10
