// Java runner for the sortlab contract.
//
// usage: java -cp build SortLab <algorithm-id> <input-file> <warmups> <repeats>

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.InvalidPathException;
import java.nio.file.Path;
import java.util.Map;
import java.util.StringTokenizer;
import java.util.function.Consumer;

public final class SortLab {
    private SortLab() {}

    // Add a new algorithm: sorts/<algorithm_id>.java and a row here.
    private static final Map<String, Consumer<long[]>> ALGORITHMS = Map.ofEntries(
            Map.entry("bubble-sort", BubbleSort::sort),
            Map.entry("cocktail-shaker-sort", CocktailShakerSort::sort),
            Map.entry("gnome-sort", GnomeSort::sort),
            Map.entry("odd-even-sort", OddEvenSort::sort),
            Map.entry("selection-sort", SelectionSort::sort),
            Map.entry("pancake-sort", PancakeSort::sort),
            Map.entry("cycle-sort", CycleSort::sort),
            Map.entry("insertion-sort", InsertionSort::sort),
            Map.entry("binary-insertion-sort", BinaryInsertionSort::sort),
            Map.entry("shell-sort", ShellSort::sort),
            Map.entry("comb-sort", CombSort::sort),
            Map.entry("merge-sort", MergeSort::sort),
            Map.entry("merge-sort-bottom-up", MergeSortBottomUp::sort),
            Map.entry("quick-sort-hoare", QuickSortHoare::sort),
            Map.entry("quick-sort-lomuto", QuickSortLomuto::sort),
            Map.entry("quick-sort-3way", QuickSort3way::sort),
            Map.entry("intro-sort", IntroSort::sort),
            Map.entry("heap-sort", HeapSort::sort),
            Map.entry("counting-sort", CountingSort::sort),
            Map.entry("pigeonhole-sort", PigeonholeSort::sort),
            Map.entry("radix-sort-lsd", RadixSortLsd::sort),
            Map.entry("gravity-sort", GravitySort::sort),
            Map.entry("builtin-sort", BuiltinSort::sort));

    /** Bad usage: message on stderr, exit code 2. */
    private static void fail(String message) {
        System.err.println(message);
        System.exit(2);
    }

    /** A warm-up or repeat count, or -1 if the text is not a non-negative integer. */
    private static int count(String text) {
        try {
            int value = Integer.parseInt(text);
            return value >= 0 ? value : -1;
        } catch (NumberFormatException e) {
            return -1;
        }
    }

    public static void main(String[] args) {
        if (args.length != 4) {
            fail("usage: SortLab <algorithm-id> <input-file> <warmups> <repeats>");
            return;
        }
        Consumer<long[]> sort = ALGORITHMS.get(args[0]);
        if (sort == null) {
            fail("unknown algorithm: " + args[0]);
            return;
        }
        int warmups = count(args[2]);
        if (warmups < 0) {
            fail("warmups must be a non-negative integer");
            return;
        }
        int repeats = count(args[3]);
        if (repeats < 0) {
            fail("repeats must be a non-negative integer");
            return;
        }

        String text;
        try {
            text = Files.readString(Path.of(args[1]));
        } catch (IOException | InvalidPathException e) {
            fail("cannot open " + args[1] + ": " + e);
            return;
        }
        StringTokenizer fields = new StringTokenizer(text); // splits on " \t\n\r\f"
        long[] data = new long[fields.countTokens()];
        for (int i = 0; i < data.length; i++) {
            String field = fields.nextToken();
            try {
                data[i] = Long.parseLong(field);
            } catch (NumberFormatException e) {
                fail("not an integer: " + field);
                return;
            }
        }

        long[] a = new long[data.length];
        long[] times = new long[repeats];
        try {
            for (int w = 0; w < warmups; w++) {
                System.arraycopy(data, 0, a, 0, data.length);
                sort.accept(a);
            }
            System.arraycopy(data, 0, a, 0, data.length);
            for (int r = 0; r < repeats; r++) {
                System.arraycopy(data, 0, a, 0, data.length);
                long start = System.nanoTime();
                sort.accept(a);
                times[r] = System.nanoTime() - start;
            }
        } catch (RuntimeException | OutOfMemoryError e) {
            // One line on stderr: the orchestrator reports the last line, not a stack trace.
            System.err.println(args[0] + " failed: " + e);
            System.exit(1);
        }

        StringBuilder out = new StringBuilder(12 * (a.length + repeats) + 2);
        for (int r = 0; r < repeats; r++) {
            if (r > 0) {
                out.append(' ');
            }
            out.append(times[r]);
        }
        out.append('\n');
        for (int i = 0; i < a.length; i++) {
            if (i > 0) {
                out.append(' ');
            }
            out.append(a[i]);
        }
        out.append('\n');
        byte[] bytes = out.toString().getBytes(StandardCharsets.US_ASCII);
        System.out.write(bytes, 0, bytes.length);
        System.out.flush();
    }
}
