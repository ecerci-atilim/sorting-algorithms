def sort(a: list[int]) -> None:
    """Comb sort: bubble sort over a gap that shrinks by a factor of 1.3."""
    n = len(a)
    gap = n
    swapped = True
    while gap > 1 or swapped:
        gap = max(1, gap * 10 // 13)
        swapped = False
        for i in range(n - gap):
            if a[i] > a[i + gap]:
                a[i], a[i + gap] = a[i + gap], a[i]
                swapped = True
