/** Selection sort: swap the first minimum of a[i..n) into position i. */
final class SelectionSort {
    private SelectionSort() {}

    static void sort(long[] a) {
        int n = a.length;
        for (int i = 0; i < n - 1; i++) {
            int m = i;
            for (int j = i + 1; j < n; j++) {
                if (a[j] < a[m]) {
                    m = j;
                }
            }
            if (m != i) {
                long t = a[i];
                a[i] = a[m];
                a[m] = t;
            }
        }
    }
}
