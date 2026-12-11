namespace SortLab.Sorts;

// Cycle sort: follow each permutation cycle, writing every value straight into place.
public static class CycleSort
{
    // Final position of item: start plus the number of smaller values after start.
    private static int Place(long[] a, int start, long item)
    {
        int pos = start;
        for (int i = start + 1; i < a.Length; i++)
        {
            if (a[i] < item)
            {
                pos++;
            }
        }
        return pos;
    }

    public static void Sort(long[] a)
    {
        for (int start = 0; start < a.Length - 1; start++)
        {
            long item = a[start];
            int pos = Place(a, start, item);
            if (pos == start)
            {
                continue;
            }
            while (item == a[pos])
            {
                pos++;
            }
            (a[pos], item) = (item, a[pos]);
            while (pos != start)
            {
                pos = Place(a, start, item);
                while (item == a[pos])
                {
                    pos++;
                }
                (a[pos], item) = (item, a[pos]);
            }
        }
    }
}
