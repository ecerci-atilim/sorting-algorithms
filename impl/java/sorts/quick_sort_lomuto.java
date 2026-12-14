/** Quick sort with Lomuto partitioning; the middle element is moved to the end as the pivot. */
final class QuickSortLomuto {
    private QuickSortLomuto() {}

    /** Lomuto partition of a[lo..hi] around the middle element; returns the pivot's final index. */
    private static int partition(long[] a, int lo, int hi) {
        int m = lo + (hi - lo) / 2;
        long t = a[m];
        a[m] = a[hi];
        a[hi] = t;
        long pivot = a[hi];
        int i = lo;
        for (int j = lo; j < hi; j++) {
            if (a[j] < pivot) {
                if (i != j) {
                    t = a[i];
                    a[i] = a[j];
                    a[j] = t;
                }
                i++;
            }
        }
        if (i != hi) {
            t = a[i];
            a[i] = a[hi];
            a[hi] = t;
        }
        return i;
    }

    /** Sorts a[lo..hi] (inclusive). Recurses into the smaller part only. */
    private static void sortRange(long[] a, int lo, int hi) {
        while (lo < hi) {
            int p = partition(a, lo, hi);
            if (p - lo < hi - p) {
                sortRange(a, lo, p - 1);
                lo = p + 1;
            } else {
                sortRange(a, p + 1, hi);
                hi = p - 1;
            }
        }
    }

    static void sort(long[] a) {
        sortRange(a, 0, a.length - 1);
    }
}
