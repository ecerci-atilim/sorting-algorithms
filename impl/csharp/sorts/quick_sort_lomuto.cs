namespace SortLab.Sorts;

// Quick sort with Lomuto partitioning; the middle element is moved to the end as the pivot.
public static class QuickSortLomuto
{
    // Partitions a[lo..hi] (inclusive) around the middle element; returns the pivot's final index p,
    // the parts are [lo, p-1] and [p+1, hi].
    private static int Partition(long[] a, int lo, int hi)
    {
        int m = lo + (hi - lo) / 2;
        (a[m], a[hi]) = (a[hi], a[m]);
        long pivot = a[hi];
        int i = lo;
        for (int j = lo; j < hi; j++)
        {
            if (a[j] < pivot)
            {
                if (i != j)
                {
                    (a[i], a[j]) = (a[j], a[i]);
                }
                i++;
            }
        }
        if (i != hi)
        {
            (a[i], a[hi]) = (a[hi], a[i]);
        }
        return i;
    }

    // Sorts a[lo..hi] (inclusive), recursing into the smaller part and looping on the larger.
    private static void SortRange(long[] a, int lo, int hi)
    {
        while (lo < hi)
        {
            int p = Partition(a, lo, hi);
            if (p - lo < hi - p)
            {
                SortRange(a, lo, p - 1);
                lo = p + 1;
            }
            else
            {
                SortRange(a, p + 1, hi);
                hi = p - 1;
            }
        }
    }

    public static void Sort(long[] a)
    {
        SortRange(a, 0, a.Length - 1);
    }
}
