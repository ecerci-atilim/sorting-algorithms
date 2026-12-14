/** Quick sort with Dijkstra's three-way partition around the middle element's value. */
final class QuickSort3way {
    private QuickSort3way() {}

    /** Sorts a[lo..hi] (inclusive). Recurses into the smaller outer part only. */
    private static void sortRange(long[] a, int lo, int hi) {
        while (lo < hi) {
            long pivot = a[lo + (hi - lo) / 2];
            int lt = lo;
            int i = lo;
            int gt = hi;
            while (i <= gt) {
                long x = a[i];
                if (x < pivot) {
                    if (lt != i) {
                        long t = a[lt];
                        a[lt] = a[i];
                        a[i] = t;
                    }
                    lt++;
                    i++;
                } else if (x > pivot) {
                    if (i != gt) {
                        long t = a[i];
                        a[i] = a[gt];
                        a[gt] = t;
                    }
                    gt--;
                } else {
                    i++;
                }
            }
            // a[lo..lt) < pivot, a[lt..gt] == pivot, a(gt..hi] > pivot
            if (lt - lo < hi - gt) {
                sortRange(a, lo, lt - 1);
                lo = gt + 1;
            } else {
                sortRange(a, gt + 1, hi);
                hi = lt - 1;
            }
        }
    }

    static void sort(long[] a) {
        sortRange(a, 0, a.length - 1);
    }
}
