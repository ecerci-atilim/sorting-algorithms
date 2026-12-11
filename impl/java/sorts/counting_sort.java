/** Stable counting sort over the value range [min, max]. */
final class CountingSort {
    private CountingSort() {}

    static void sort(long[] a) {
        int n = a.length;
        if (n < 2) {
            return;
        }
        long lo = a[0];
        long hi = a[0];
        for (int i = 1; i < n; i++) {
            lo = Math.min(lo, a[i]);
            hi = Math.max(hi, a[i]);
        }
        int[] count = new int[Math.toIntExact(hi - lo + 1)]; // throws if the range is too large
        for (int i = 0; i < n; i++) {
            count[(int) (a[i] - lo)]++;
        }
        for (int v = 1; v < count.length; v++) {
            count[v] += count[v - 1]; // end position of value v
        }
        long[] out = new long[n];
        for (int i = n - 1; i >= 0; i--) {
            out[--count[(int) (a[i] - lo)]] = a[i];
        }
        System.arraycopy(out, 0, a, 0, n);
    }
}
