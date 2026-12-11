using System;

namespace SortLab.Sorts;

// Top-down merge sort with one auxiliary buffer allocated once.
public static class MergeSort
{
    // Sorts a[lo..hi) using buf as scratch space.
    private static void SortRange(long[] a, long[] buf, int lo, int hi)
    {
        if (hi - lo < 2)
        {
            return;
        }
        int mid = lo + (hi - lo) / 2;
        SortRange(a, buf, lo, mid);
        SortRange(a, buf, mid, hi);
        Array.Copy(a, lo, buf, lo, hi - lo);
        int i = lo, j = mid;
        for (int k = lo; k < hi; k++)
        {
            if (j >= hi || (i < mid && buf[i] <= buf[j]))
            {
                a[k] = buf[i++];
            }
            else
            {
                a[k] = buf[j++];
            }
        }
    }

    public static void Sort(long[] a)
    {
        if (a.Length < 2)
        {
            return;
        }
        long[] buf = new long[a.Length];
        SortRange(a, buf, 0, a.Length);
    }
}
