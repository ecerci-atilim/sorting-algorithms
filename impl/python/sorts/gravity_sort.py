def sort(a: list[int]) -> None:
    """Gravity (bead) sort: drop the beads rod by rod, top rod first, toward the end."""
    n = len(a)
    if n < 2:
        return
    lo, hi = min(a), max(a)
    keys = [x - lo for x in a]
    cnt = [0] * (hi - lo + 1)  # cnt[v] = number of keys equal to v
    for k in keys:
        cnt[k] += 1
    # a[i] stays lo + the number of beads in row i.
    c = 0  # beads on rod t = keys > t
    for t in range(hi - lo - 1, -1, -1):
        c += cnt[t + 1]
        first = n - c
        for i in range(n):
            loses = keys[i] > t
            gains = i >= first
            if loses != gains:
                a[i] += 1 if gains else -1
