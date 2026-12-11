def sort(a: list[int]) -> None:
    """Stable counting sort over the value range [min, max]."""
    n = len(a)
    if n < 2:
        return
    lo, hi = min(a), max(a)
    count = [0] * (hi - lo + 1)
    for x in a:
        count[x - lo] += 1
    for v in range(1, len(count)):
        count[v] += count[v - 1]  # count[v] = end position of value v
    out = [0] * n
    for i in range(n - 1, -1, -1):
        x = a[i]
        count[x - lo] -= 1
        out[count[x - lo]] = x
    a[:] = out
