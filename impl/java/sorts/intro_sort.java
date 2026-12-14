/**
 * Intro sort: quick sort with a median-of-three pivot and Hoare partitioning that falls
 * back to heap sort past a depth of 2 * floor(log2 n), leaving ranges of 16 or fewer
 * elements for one insertion sort pass at the end.
 */
final class IntroSort {
    private IntroSort() {}

    /** Ranges this size or smaller are left for the final insertion sort. */
    private static final int SMALL = 16;

    /** heap-sort's sift-down on the max-heap a[base..base+n), heap index k at a[base + k]. */
    private static void siftDown(long[] a, int base, int i, int n) {
        while (true) {
            int child = 2 * i + 1;
            if (child >= n) {
                return;
            }
            if (child + 1 < n && a[base + child + 1] > a[base + child]) {
                child++;
            }
            if (a[base + child] <= a[base + i]) {
                return;
            }
            long t = a[base + i];
            a[base + i] = a[base + child];
            a[base + child] = t;
            i = child;
        }
    }

    /** heap-sort on a[lo..hi] (inclusive). */
    private static void heapSort(long[] a, int lo, int hi) {
        int n = hi - lo + 1;
        for (int i = n / 2 - 1; i >= 0; i--) {
            siftDown(a, lo, i, n);
        }
        for (int end = n - 1; end > 0; end--) {
            long t = a[lo];
            a[lo] = a[lo + end];
            a[lo + end] = t;
            siftDown(a, lo, 0, end);
        }
    }

    /** Hoare partition of a[lo..hi] around the value pivot, as in quick-sort-hoare. */
    private static int partition(long[] a, int lo, int hi, long pivot) {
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

    /** Quick sorts a[lo..hi] (inclusive) down to ranges of SMALL or fewer elements. */
    private static void loop(long[] a, int lo, int hi, int depth) {
        while (hi - lo + 1 > SMALL) {
            if (depth == 0) {
                heapSort(a, lo, hi);
                return;
            }
            depth--;
            int mid = lo + (hi - lo) / 2;
            long x = a[lo];
            long y = a[mid];
            long z = a[hi];
            long pivot;
            if (x < y) {
                pivot = y < z ? y : (x < z ? z : x);
            } else {
                pivot = x < z ? x : (y < z ? z : y);
            }
            int p = partition(a, lo, hi, pivot);
            if (p - lo < hi - p) {
                loop(a, lo, p, depth);
                lo = p + 1;
            } else {
                loop(a, p + 1, hi, depth);
                hi = p;
            }
        }
    }

    static void sort(long[] a) {
        int n = a.length;
        if (n < 2) {
            return;
        }
        int lg = 0;
        for (int m = n; m > 1; m /= 2) {
            lg++;
        }
        loop(a, 0, n - 1, 2 * lg);
        // The final pass is insertion-sort over the whole array.
        for (int i = 1; i < n; i++) {
            long key = a[i];
            int j = i - 1;
            while (j >= 0 && a[j] > key) {
                a[j + 1] = a[j];
                j--;
            }
            a[j + 1] = key;
        }
    }
}
