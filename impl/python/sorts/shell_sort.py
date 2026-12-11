def sort(a: list[int]) -> None:
    """Shell sort with Knuth's gap sequence 1, 4, 13, 40, ..."""
    n = len(a)
    h = 1
    while h < n // 3:
        h = 3 * h + 1
    while h >= 1:
        for i in range(h, n):
            key = a[i]
            j = i
            while j >= h and a[j - h] > key:
                a[j] = a[j - h]
                j -= h
            a[j] = key
        h //= 3
