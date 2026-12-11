/** Comb sort: bubble sort over a gap that shrinks by a factor of 1.3. */
final class CombSort {
    private CombSort() {}

    static void sort(long[] a) {
        int n = a.length;
        int gap = n;
        boolean swapped = true;
        while (gap > 1 || swapped) {
            gap = Math.max(1, (int) (gap * 10L / 13));
            swapped = false;
            for (int i = 0; i + gap < n; i++) {
                if (a[i] > a[i + gap]) {
                    long t = a[i];
                    a[i] = a[i + gap];
                    a[i + gap] = t;
                    swapped = true;
                }
            }
        }
    }
}
