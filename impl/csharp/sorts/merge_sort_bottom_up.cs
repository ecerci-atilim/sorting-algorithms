using System;

namespace SortLab.Sorts;

// Bottom-up merge sort: merges runs of width 1, 2, 4, ... through one buffer allocated once.
public static class MergeSortBottomUp
{
    public static void Sort(long[] a)
    {
        int n = a.Length;
        long[] buf = new long[n];
        for (int width = 1; width < n; width *= 2)
        {
            for (int lo = 0; lo + width < n; lo += 2 * width)
            {
                int mid = lo + width;
                int hi = Math.Min(lo + 2 * width, n);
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
        }
    }
}
