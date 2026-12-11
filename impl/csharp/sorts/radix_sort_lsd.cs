using System;

namespace SortLab.Sorts;

// LSD radix sort, base 10, on keys x - min (so negatives work).
public static class RadixSortLsd
{
    public static void Sort(long[] a)
    {
        int n = a.Length;
        if (n < 2)
        {
            return;
        }
        long lo = a[0], hi = a[0];
        for (int i = 1; i < n; i++)
        {
            if (a[i] < lo)
            {
                lo = a[i];
            }
            if (a[i] > hi)
            {
                hi = a[i];
            }
        }
        ulong span = (ulong)(hi - lo);
        long[] output = new long[n];
        for (ulong exp = 1; span / exp > 0; exp *= 10)
        {
            int[] count = new int[10];
            for (int i = 0; i < n; i++)
            {
                count[(int)((ulong)(a[i] - lo) / exp % 10)]++;
            }
            for (int d = 1; d < 10; d++)
            {
                count[d] += count[d - 1];
            }
            for (int i = n - 1; i >= 0; i--)
            {
                output[--count[(int)((ulong)(a[i] - lo) / exp % 10)]] = a[i];
            }
            Array.Copy(output, a, n);
        }
    }
}
