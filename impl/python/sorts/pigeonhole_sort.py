def sort(a: list[int]) -> None:
    """Pigeonhole sort: one list per possible value, emptied back in key order."""
    n = len(a)
    if n < 2:
        return
    lo, hi = min(a), max(a)
    holes: list[list[int]] = [[] for _ in range(hi - lo + 1)]
    for x in a:
        holes[x - lo].append(x)
    k = 0
    for hole in holes:
        for x in hole:
            a[k] = x
            k += 1
