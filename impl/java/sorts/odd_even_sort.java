/** Odd-even (brick) sort: rounds of an odd phase and an even phase until a round makes no swap. */
final class OddEvenSort {
    private OddEvenSort() {}

    static void sort(long[] a) {
        int n = a.length;
        boolean swapped = true;
        while (swapped) {
            swapped = false;
            // Odd phase (pairs starting at 1, 3, ...), then even phase (0, 2, ...).
            for (int start = 1; start >= 0; start--) {
                for (int i = start; i + 1 < n; i += 2) {
                    if (a[i] > a[i + 1]) {
                        long t = a[i];
                        a[i] = a[i + 1];
                        a[i + 1] = t;
                        swapped = true;
                    }
                }
            }
        }
    }
}
