/** LSD radix sort, base 10, on keys x - min (so negatives work). */
final class RadixSortLsd {
    private RadixSortLsd() {}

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
        long span = hi - lo; // >= 0 and below 2^32 for 32-bit inputs, so signed long math is exact
        long[] out = new long[n];
        for (long exp = 1; span / exp > 0; exp *= 10) {
            int[] count = new int[10];
            for (int i = 0; i < n; i++) {
                count[(int) ((a[i] - lo) / exp % 10)]++;
            }
            for (int d = 1; d < 10; d++) {
                count[d] += count[d - 1];
            }
            for (int i = n - 1; i >= 0; i--) {
                out[--count[(int) ((a[i] - lo) / exp % 10)]] = a[i];
            }
            System.arraycopy(out, 0, a, 0, n);
        }
    }
}
