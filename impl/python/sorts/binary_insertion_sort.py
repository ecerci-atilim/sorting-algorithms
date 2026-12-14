def sort(a: list[int]) -> None:
    for i in range(1, len(a)):
        key = a[i]
        # First position in a[0..i) whose value is greater than key.
        lo, hi = 0, i
        while lo < hi:
            mid = lo + (hi - lo) // 2
            if key < a[mid]:
                hi = mid
            else:
                lo = mid + 1
        for j in range(i, lo, -1):
            a[j] = a[j - 1]
        a[lo] = key
