using System;

namespace SortLab.Sorts;

// Comb sort: bubble sort over a gap that shrinks by a factor of 1.3.
public static class CombSort
{
    public static void Sort(long[] a)
    {
        int n = a.Length;
        int gap = n;
        bool swapped = true;
        while (gap > 1 || swapped)
        {
            gap = (int)Math.Max(1L, gap * 10L / 13); // 64-bit product: no overflow for any n
            swapped = false;
            for (int i = 0; i + gap < n; i++)
            {
                if (a[i] > a[i + gap])
                {
                    (a[i], a[i + gap]) = (a[i + gap], a[i]);
                    swapped = true;
                }
            }
        }
    }
}
