/** Gnome sort: step forward while the pair is in order, otherwise swap and step back. */
final class GnomeSort {
    private GnomeSort() {}

    static void sort(long[] a) {
        int n = a.length;
        int i = 0;
        while (i < n) {
            if (i == 0 || a[i - 1] <= a[i]) {
                i++;
            } else {
                long t = a[i - 1];
                a[i - 1] = a[i];
                a[i] = t;
                i--;
            }
        }
    }
}
