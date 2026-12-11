/** Cocktail shaker sort: bubble sort with passes alternating forward and backward. */
final class CocktailShakerSort {
    private CocktailShakerSort() {}

    static void sort(long[] a) {
        int lo = 0;
        int hi = a.length - 1;
        while (lo < hi) {
            boolean swapped = false;
            for (int j = lo; j < hi; j++) {
                if (a[j] > a[j + 1]) {
                    long t = a[j];
                    a[j] = a[j + 1];
                    a[j + 1] = t;
                    swapped = true;
                }
            }
            hi--;
            if (!swapped) {
                break;
            }
            swapped = false;
            for (int j = hi - 1; j >= lo; j--) {
                if (a[j] > a[j + 1]) {
                    long t = a[j];
                    a[j] = a[j + 1];
                    a[j + 1] = t;
                    swapped = true;
                }
            }
            lo++;
            if (!swapped) {
                break;
            }
        }
    }
}
