def flip(a: list[int], k: int) -> None:
    """Reverse a[0..k] (inclusive), the only way pancake sort changes the array."""
    i, j = 0, k
    while i < j:
        a[i], a[j] = a[j], a[i]
        i += 1
        j -= 1


def sort(a: list[int]) -> None:
    """Pancake sort: flip the largest unsorted value to the top, then down into place."""
    for size in range(len(a), 1, -1):
        m = 0
        for i in range(1, size):
            if a[i] > a[m]:
                m = i
        if m != size - 1:
            if m != 0:
                flip(a, m)
            flip(a, size - 1)
