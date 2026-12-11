def sort(a: list[int]) -> None:
    """Gnome sort: step forward while the pair is in order, otherwise swap and step back."""
    n = len(a)
    i = 0
    while i < n:
        if i == 0 or a[i - 1] <= a[i]:
            i += 1
        else:
            a[i - 1], a[i] = a[i], a[i - 1]
            i -= 1
