/** Bubble sort with early exit; pass p scans a[0 .. n-1-p). */
final class BubbleSort {
    private BubbleSort() {}

    static void sort(long[] a) {
        int n = a.length;
        for (int p = 0; p < n - 1; p++) {
            boolean swapped = false;
            for (int j = 0; j < n - 1 - p; j++) {
                if (a[j] > a[j + 1]) {
                    long t = a[j];
                    a[j] = a[j + 1];
                    a[j + 1] = t;
                    swapped = true;
                }
            }
            if (!swapped) {
                break;
            }
        }
    }
}
