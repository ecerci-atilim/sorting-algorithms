/** Top-down merge sort with one auxiliary buffer allocated once. */
final class MergeSort {
    private MergeSort() {}

    /** Sorts a[lo..hi) using buf as scratch space. */
    private static void sortRange(long[] a, long[] buf, int lo, int hi) {
        if (hi - lo < 2) {
            return;
        }
        int mid = lo + (hi - lo) / 2;
        sortRange(a, buf, lo, mid);
        sortRange(a, buf, mid, hi);
        System.arraycopy(a, lo, buf, lo, hi - lo);
        int i = lo;
        int j = mid;
        for (int k = lo; k < hi; k++) {
            if (j >= hi || (i < mid && buf[i] <= buf[j])) {
                a[k] = buf[i++];
            } else {
                a[k] = buf[j++];
            }
        }
    }

    static void sort(long[] a) {
        if (a.length < 2) {
            return;
        }
        long[] buf = new long[a.length];
        sortRange(a, buf, 0, a.length);
    }
}
