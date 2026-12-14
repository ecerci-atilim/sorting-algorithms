// C# runner for the sortlab contract.
//
// usage: SortLab <algorithm-id> <input-file> <warmups> <repeats>
//        SortLab --version

using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using SortLab.Sorts;

namespace SortLab;

internal static class Program
{
    // Add a new algorithm: sorts/<algorithm_id>.cs and a row here.
    private static readonly Dictionary<string, Action<long[]>> Algorithms = new(StringComparer.Ordinal)
    {
        ["bubble-sort"] = BubbleSort.Sort,
        ["cocktail-shaker-sort"] = CocktailShakerSort.Sort,
        ["gnome-sort"] = GnomeSort.Sort,
        ["odd-even-sort"] = OddEvenSort.Sort,
        ["selection-sort"] = SelectionSort.Sort,
        ["pancake-sort"] = PancakeSort.Sort,
        ["cycle-sort"] = CycleSort.Sort,
        ["insertion-sort"] = InsertionSort.Sort,
        ["binary-insertion-sort"] = BinaryInsertionSort.Sort,
        ["shell-sort"] = ShellSort.Sort,
        ["comb-sort"] = CombSort.Sort,
        ["merge-sort"] = MergeSort.Sort,
        ["merge-sort-bottom-up"] = MergeSortBottomUp.Sort,
        ["quick-sort-hoare"] = QuickSortHoare.Sort,
        ["quick-sort-lomuto"] = QuickSortLomuto.Sort,
        ["quick-sort-3way"] = QuickSort3way.Sort,
        ["intro-sort"] = IntroSort.Sort,
        ["heap-sort"] = HeapSort.Sort,
        ["counting-sort"] = CountingSort.Sort,
        ["pigeonhole-sort"] = PigeonholeSort.Sort,
        ["radix-sort-lsd"] = RadixSortLsd.Sort,
        ["gravity-sort"] = GravitySort.Sort,
        ["builtin-sort"] = BuiltinSort.Sort,
    };

    // Bad usage: message on stderr, exit code 2.
    private static int Fail(string message)
    {
        Console.Error.Write(message + "\n");
        return 2;
    }

    // A warm-up or repeat count, or -1 if the text is not a non-negative integer.
    private static int Count(string text) =>
        int.TryParse(text, NumberStyles.None, CultureInfo.InvariantCulture, out int value) ? value : -1;

    private static int Main(string[] args)
    {
        if (args.Length == 1 && args[0] == "--version")
        {
            Console.Out.Write(RuntimeInformation.FrameworkDescription + "\n");
            return 0;
        }
        if (args.Length != 4)
        {
            return Fail("usage: SortLab <algorithm-id> <input-file> <warmups> <repeats>");
        }
        if (!Algorithms.TryGetValue(args[0], out Action<long[]>? sort))
        {
            return Fail("unknown algorithm: " + args[0]);
        }
        int warmups = Count(args[2]);
        if (warmups < 0)
        {
            return Fail("warmups must be a non-negative integer");
        }
        int repeats = Count(args[3]);
        if (repeats < 0)
        {
            return Fail("repeats must be a non-negative integer");
        }

        string text;
        try
        {
            text = File.ReadAllText(args[1]);
        }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException or ArgumentException
                                       or NotSupportedException)
        {
            return Fail("cannot open " + args[1] + ": " + e.Message);
        }
        string[] fields = text.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries); // any whitespace
        long[] data = new long[fields.Length];
        for (int i = 0; i < fields.Length; i++)
        {
            if (!long.TryParse(fields[i], NumberStyles.AllowLeadingSign, CultureInfo.InvariantCulture, out data[i]))
            {
                return Fail("not an integer: " + fields[i]);
            }
        }

        long[] a = new long[data.Length];
        long[] times = new long[repeats];
        try
        {
            for (int w = 0; w < warmups; w++)
            {
                Array.Copy(data, a, data.Length);
                sort(a);
            }
            Array.Copy(data, a, data.Length);
            for (int r = 0; r < repeats; r++)
            {
                Array.Copy(data, a, data.Length);
                long start = Stopwatch.GetTimestamp();
                sort(a);
                long stop = Stopwatch.GetTimestamp();
                times[r] = (long)((double)(stop - start) * 1e9 / Stopwatch.Frequency);
            }
        }
        catch (Exception e)
        {
            // One line on stderr: the orchestrator reports the last line, not a stack trace.
            Console.Error.Write(args[0] + " failed: " + e.GetType().Name + ": " + e.Message + "\n");
            return 1;
        }

        StringBuilder sb = new StringBuilder(12 * (a.Length + repeats) + 2);
        for (int r = 0; r < repeats; r++)
        {
            if (r > 0)
            {
                sb.Append(' ');
            }
            sb.Append(times[r].ToString(CultureInfo.InvariantCulture));
        }
        sb.Append('\n');
        for (int i = 0; i < a.Length; i++)
        {
            if (i > 0)
            {
                sb.Append(' ');
            }
            sb.Append(a[i].ToString(CultureInfo.InvariantCulture));
        }
        sb.Append('\n');
        byte[] bytes = Encoding.ASCII.GetBytes(sb.ToString());
        using (Stream stdout = Console.OpenStandardOutput())
        {
            stdout.Write(bytes, 0, bytes.Length);
        }
        return 0;
    }
}
