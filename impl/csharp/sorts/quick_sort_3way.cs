namespace SortLab.Sorts;

// Quick sort with Dijkstra's three-way partition around the middle element's value.
public static class QuickSort3way
{
    // Sorts a[lo..hi] (inclusive), recursing into the smaller outer part and looping on the larger.
    private static void SortRange(long[] a, int lo, int hi)
    {
        while (lo < hi)
        {
            long pivot = a[lo + (hi - lo) / 2];
            int lt = lo, i = lo, gt = hi;
            while (i <= gt)
            {
                long x = a[i];
                if (x < pivot)
                {
                    if (lt != i)
                    {
                        (a[lt], a[i]) = (a[i], a[lt]);
                    }
                    lt++;
                    i++;
                }
                else if (x > pivot)
                {
                    if (i != gt)
                    {
                        (a[i], a[gt]) = (a[gt], a[i]);
                    }
                    gt--;
                }
                else
                {
                    i++;
                }
            }
            // a[lo..lt) < pivot, a[lt..gt] == pivot, a(gt..hi] > pivot
            if (lt - lo < hi - gt)
            {
                SortRange(a, lo, lt - 1);
                lo = gt + 1;
            }
            else
            {
                SortRange(a, gt + 1, hi);
                hi = lt - 1;
            }
        }
    }

    public static void Sort(long[] a)
    {
        SortRange(a, 0, a.Length - 1);
    }
}
