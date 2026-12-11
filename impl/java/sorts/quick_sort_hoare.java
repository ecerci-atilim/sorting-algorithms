/** Quick sort with Hoare partitioning and a middle pivot. */
final class QuickSortHoare {
    private QuickSortHoare() {}

    /** Hoare partition of a[lo..hi] around the middle element's value. */
    private static int partition(long[] a, int lo, int hi) {
        long pivot = a[lo + (hi - lo) / 2];
        int i = lo - 1;
        int j = hi + 1;
        while (true) {
            do {
                i++;
            } while (a[i] < pivot);
            do {
                j--;
            } while (a[j] > pivot);
            if (i >= j) {
                return j;
            }
            long t = a[i];
            a[i] = a[j];
            a[j] = t;
        }
    }

    /** Sorts a[lo..hi] (inclusive). Recurses into the smaller part only. */
    private static void sortRange(long[] a, int lo, int hi) {
        while (lo < hi) {
            int p = partition(a, lo, hi);
            if (p - lo < hi - p) {
                sortRange(a, lo, p);
                lo = p + 1;
            } else {
                sortRange(a, p + 1, hi);
                hi = p;
            }
        }
    }

    static void sort(long[] a) {
        sortRange(a, 0, a.length - 1);
    }
}
