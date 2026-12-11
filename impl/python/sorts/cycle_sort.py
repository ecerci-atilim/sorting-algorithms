def place(a: list[int], start: int, item: int) -> int:
    """Final position of item: start plus the number of smaller values after start."""
    pos = start
    for i in range(start + 1, len(a)):
        if a[i] < item:
            pos += 1
    return pos


def sort(a: list[int]) -> None:
    """Cycle sort: follow each permutation cycle, writing every value straight into place."""
    for start in range(len(a) - 1):
        item = a[start]
        pos = place(a, start, item)
        if pos == start:
            continue
        while item == a[pos]:
            pos += 1
        a[pos], item = item, a[pos]
        while pos != start:
            pos = place(a, start, item)
            while item == a[pos]:
                pos += 1
            a[pos], item = item, a[pos]
