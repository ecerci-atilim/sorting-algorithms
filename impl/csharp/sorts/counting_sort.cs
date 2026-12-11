using System;

namespace SortLab.Sorts;

// Stable counting sort over the value range [min, max].
public static class CountingSort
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
        int[] count = new int[hi - lo + 1];
        for (int i = 0; i < n; i++)
        {
            count[(int)(a[i] - lo)]++;
        }
        for (int v = 1; v < count.Length; v++)
        {
            count[v] += count[v - 1]; // end position of value v
        }
        long[] output = new long[n];
        for (int i = n - 1; i >= 0; i--)
        {
            output[--count[(int)(a[i] - lo)]] = a[i];
        }
        Array.Copy(output, a, n);
    }
}
