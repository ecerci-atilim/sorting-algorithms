/** Heap sort: Floyd heap construction, then repeated root extraction. */
final class HeapSort {
    private HeapSort() {}

    /** Moves a[i] down the max-heap a[0..n) until neither child is larger. */
    private static void siftDown(long[] a, int i, int n) {
        while (true) {
            int child = 2 * i + 1;
            if (child >= n) {
                return;
            }
            if (child + 1 < n && a[child + 1] > a[child]) {
                child++;
            }
            if (a[child] <= a[i]) {
                return;
            }
            long t = a[i];
            a[i] = a[child];
            a[child] = t;
            i = child;
        }
    }

    static void sort(long[] a) {
        int n = a.length;
        for (int i = n / 2 - 1; i >= 0; i--) {
            siftDown(a, i, n);
        }
        for (int end = n - 1; end > 0; end--) {
            long t = a[0];
            a[0] = a[end];
            a[end] = t;
            siftDown(a, 0, end);
        }
    }
}
