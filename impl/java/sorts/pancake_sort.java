/** Pancake sort: flip the largest unsorted value to the top, then down into place. */
final class PancakeSort {
    private PancakeSort() {}

    /** Reverses a[0..k] (inclusive), the only way pancake sort changes the array. */
    private static void flip(long[] a, int k) {
        for (int i = 0, j = k; i < j; i++, j--) {
            long t = a[i];
            a[i] = a[j];
            a[j] = t;
        }
    }

    static void sort(long[] a) {
        for (int size = a.length; size > 1; size--) {
            int m = 0;
            for (int i = 1; i < size; i++) {
                if (a[i] > a[m]) {
                    m = i;
                }
            }
            if (m != size - 1) {
                if (m != 0) {
                    flip(a, m);
                }
                flip(a, size - 1);
            }
        }
    }
}
