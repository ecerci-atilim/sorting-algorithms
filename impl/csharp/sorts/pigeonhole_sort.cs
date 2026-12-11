using System.Collections.Generic;

namespace SortLab.Sorts;

// Pigeonhole sort: one list per possible value, emptied back in key order.
public static class PigeonholeSort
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
        // Hole h is a growable list, null (empty) until its first value.
        List<long>?[] holes = new List<long>?[hi - lo + 1];
        for (int i = 0; i < n; i++)
        {
            (holes[(int)(a[i] - lo)] ??= new List<long>()).Add(a[i]);
        }
        int k = 0;
        foreach (List<long>? hole in holes)
        {
            if (hole == null)
            {
                continue;
            }
            foreach (long x in hole)
            {
                a[k++] = x;
            }
        }
    }
}
