import java.util.Arrays;

/** Java's own sort for primitive arrays: Arrays.sort(long[]), a dual-pivot quick sort. */
final class BuiltinSort {
    private BuiltinSort() {}

    static void sort(long[] a) {
        Arrays.sort(a);
    }
}
