def sort(a: list[int]) -> None:
    """Bubble sort with early exit; pass p scans a[0 .. n-1-p)."""
    n = len(a)
    for p in range(n - 1):
        swapped = False
        for j in range(n - 1 - p):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        if not swapped:
            break
