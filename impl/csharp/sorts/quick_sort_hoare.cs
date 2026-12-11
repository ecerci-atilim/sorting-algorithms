namespace SortLab.Sorts;

// Quick sort with Hoare partitioning around the middle element's value.
public static class QuickSortHoare
{
    // Partitions a[lo..hi] (inclusive); returns j, the parts are [lo, j] and [j+1, hi].
    private static int Partition(long[] a, int lo, int hi)
    {
        long pivot = a[lo + (hi - lo) / 2];
        int i = lo - 1, j = hi + 1;
        while (true)
        {
            do
            {
                i++;
            } while (a[i] < pivot);
            do
            {
                j--;
            } while (a[j] > pivot);
            if (i >= j)
            {
                return j;
            }
            (a[i], a[j]) = (a[j], a[i]);
        }
    }

    // Sorts a[lo..hi] (inclusive), recursing into the smaller part and looping on the larger.
    private static void SortRange(long[] a, int lo, int hi)
    {
        while (lo < hi)
        {
            int p = Partition(a, lo, hi);
            if (p - lo < hi - p)
            {
                SortRange(a, lo, p);
                lo = p + 1;
            }
            else
            {
                SortRange(a, p + 1, hi);
                hi = p;
            }
        }
    }

    public static void Sort(long[] a)
    {
        SortRange(a, 0, a.Length - 1);
    }
}
