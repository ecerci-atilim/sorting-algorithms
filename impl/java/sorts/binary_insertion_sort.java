/** Insertion sort that finds each insertion point by binary search, then shifts. */
final class BinaryInsertionSort {
    private BinaryInsertionSort() {}

    static void sort(long[] a) {
        for (int i = 1; i < a.length; i++) {
            long key = a[i];
            // First position in a[0..i) whose value is greater than key.
            int lo = 0;
            int hi = i;
            while (lo < hi) {
                int mid = lo + (hi - lo) / 2;
                if (key < a[mid]) {
                    hi = mid;
                } else {
                    lo = mid + 1;
                }
            }
            for (int j = i; j > lo; j--) {
                a[j] = a[j - 1];
            }
            a[lo] = key;
        }
    }
}
