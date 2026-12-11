/** Cycle sort: follow each permutation cycle, writing every value straight into place. */
final class CycleSort {
    private CycleSort() {}

    /** Final position of item: start plus the number of smaller values after start. */
    private static int place(long[] a, int start, long item) {
        int pos = start;
        for (int i = start + 1; i < a.length; i++) {
            if (a[i] < item) {
                pos++;
            }
        }
        return pos;
    }

    static void sort(long[] a) {
        for (int start = 0; start < a.length - 1; start++) {
            long item = a[start];
            int pos = place(a, start, item);
            if (pos == start) {
                continue;
            }
            while (item == a[pos]) {
                pos++;
            }
            long held = a[pos];
            a[pos] = item;
            item = held;
            while (pos != start) {
                pos = place(a, start, item);
                while (item == a[pos]) {
                    pos++;
                }
                held = a[pos];
                a[pos] = item;
                item = held;
            }
        }
    }
}
