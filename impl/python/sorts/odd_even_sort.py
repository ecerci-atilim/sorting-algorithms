def sort(a: list[int]) -> None:
    """Rounds of an odd phase (pairs at 1, 3, ...) and an even phase (0, 2, ...),
    until a round makes no swap."""
    n = len(a)
    swapped = True
    while swapped:
        swapped = False
        for start in (1, 0):
            for i in range(start, n - 1, 2):
                if a[i] > a[i + 1]:
                    a[i], a[i + 1] = a[i + 1], a[i]
                    swapped = True
