def sort(a: list[int]) -> None:
    """Cocktail shaker sort: bubble passes alternating forward and backward."""
    lo, hi = 0, len(a) - 1
    while lo < hi:
        swapped = False
        for j in range(lo, hi):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        hi -= 1
        if not swapped:
            break
        swapped = False
        for j in range(hi - 1, lo - 1, -1):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        lo += 1
        if not swapped:
            break
