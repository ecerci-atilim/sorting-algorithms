/** Pigeonhole sort: one list per possible value, emptied back in key order. */
final class PigeonholeSort {
    private PigeonholeSort() {}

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
        // Hole h is the growable list holes[h][0 .. len[h]); null until its first value.
        int k = Math.toIntExact(hi - lo + 1); // throws if the range is too large
        long[][] holes = new long[k][];
        int[] len = new int[k];
        for (int i = 0; i < n; i++) {
            int h = (int) (a[i] - lo);
            if (holes[h] == null) {
                holes[h] = new long[4];
            } else if (len[h] == holes[h].length) {
                long[] grown = new long[2 * len[h]];
                System.arraycopy(holes[h], 0, grown, 0, len[h]);
                holes[h] = grown;
            }
            holes[h][len[h]++] = a[i];
        }
        int out = 0;
        for (int h = 0; h < k; h++) {
            for (int j = 0; j < len[h]; j++) {
                a[out++] = holes[h][j];
            }
        }
    }
}
